"""
Stage A — INGEST (deterministic, no LLM).

Any dropped format → normalized text chunks with source refs.
Native: .txt .md .json .csv .html and http(s) URLs.
Optional (used when the library is installed): .docx (python-docx),
.pdf (pymupdf → pypdf), .xlsx (openpyxl).
"""
from __future__ import annotations

import csv
import io
import json
import logging
import os
import re
from pathlib import Path
from typing import Any

logger = logging.getLogger("kb-compiler")

CHUNK_CHARS = 3000

# SECURITY: SSRF protection — only allow fetching from these domains.
# Set KB_ALLOWED_DOMAINS=example.com,docs.mysite.com in .env to restrict.
# If empty, all public http(s) URLs are allowed (less secure; set in dev only).
_ALLOWED_DOMAINS: list[str] = [
    d.strip().lower()
    for d in os.environ.get("KB_ALLOWED_DOMAINS", "").split(",")
    if d.strip()
]


def _is_url_allowed(url: str) -> bool:
    """Return True if the URL's hostname is in the allowlist (or list is empty)."""
    if not _ALLOWED_DOMAINS:
        return True  # No restriction configured
    try:
        from urllib.parse import urlparse
        hostname = urlparse(url).hostname or ""
        return any(hostname == d or hostname.endswith("." + d) for d in _ALLOWED_DOMAINS)
    except Exception:
        return False


def _strip_html(html: str) -> str:
    html = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", html, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", html)
    return re.sub(r"\s+", " ", text).strip()


def _read_file(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix in (".txt", ".md", ".yaml", ".yml"):
        return path.read_text(encoding="utf-8", errors="replace")
    if suffix == ".json":
        try:
            return json.dumps(json.loads(path.read_text(encoding="utf-8")), indent=1, ensure_ascii=False)
        except json.JSONDecodeError:
            return path.read_text(encoding="utf-8", errors="replace")
    if suffix == ".csv":
        out = io.StringIO()
        with open(path, newline="", encoding="utf-8", errors="replace") as f:
            for row in csv.reader(f):
                out.write(" | ".join(cell.strip() for cell in row) + "\n")
        return out.getvalue()
    if suffix in (".html", ".htm"):
        return _strip_html(path.read_text(encoding="utf-8", errors="replace"))
    if suffix == ".docx":
        try:
            import docx  # type: ignore

            document = docx.Document(str(path))
            return "\n".join(p.text for p in document.paragraphs if p.text.strip())
        except ImportError:
            logger.warning("[INGEST] python-docx not installed — skipping %s", path.name)
            return ""
    if suffix == ".pdf":
        for lib in ("fitz", "pypdf"):
            try:
                if lib == "fitz":
                    import fitz  # type: ignore

                    doc = fitz.open(str(path))
                    return "\n".join(page.get_text() for page in doc)
                import pypdf  # type: ignore

                reader = pypdf.PdfReader(str(path))
                return "\n".join((page.extract_text() or "") for page in reader.pages)
            except ImportError:
                continue
        logger.warning("[INGEST] no PDF library installed — skipping %s", path.name)
        return ""
    if suffix == ".xlsx":
        try:
            import openpyxl  # type: ignore

            wb = openpyxl.load_workbook(str(path), read_only=True, data_only=True)
            lines = []
            for ws in wb.worksheets:
                for row in ws.iter_rows(values_only=True):
                    cells = [str(c) for c in row if c is not None]
                    if cells:
                        lines.append(" | ".join(cells))
            return "\n".join(lines)
        except ImportError:
            logger.warning("[INGEST] openpyxl not installed — skipping %s", path.name)
            return ""
    logger.warning("[INGEST] Unsupported format %s — skipping", path.name)
    return ""


def _fetch_url(url: str) -> str:
    # SECURITY: Fail-closed SSRF validation (DNS resolution + IPv4/IPv6 private blocks + redirect re-check)
    from backend.security import safe_http_get
    import os

    raw_domains = os.environ.get("KB_ALLOWED_DOMAINS", "").strip()
    allowed = {d.strip().lower() for d in raw_domains.split(",") if d.strip()} if raw_domains else None
    try:
        resp = safe_http_get(url, timeout=30.0, max_redirects=3, allowed_domains=allowed)
        resp.raise_for_status()
        ctype = resp.headers.get("content-type", "")
        return _strip_html(resp.text) if "html" in ctype else resp.text
    except Exception as exc:
        logger.warning("[INGEST] SSRF/URL fetch blocked or failed %s: %s", url, exc)
        return ""


def _chunk(text: str, source: str) -> list[dict[str, Any]]:
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if not text:
        return []
    chunks: list[dict[str, Any]] = []
    paragraphs = text.split("\n\n")
    buf = ""
    for para in paragraphs:
        if len(buf) + len(para) > CHUNK_CHARS and buf:
            chunks.append({"source": source, "chunk_id": f"{source}#{len(chunks)}", "text": buf.strip()})
            buf = ""
        buf += para + "\n\n"
    if buf.strip():
        chunks.append({"source": source, "chunk_id": f"{source}#{len(chunks)}", "text": buf.strip()})
    return chunks


def ingest_sources(sources: list[str], base_dir: Path) -> list[dict[str, Any]]:
    """Resolve globs/paths/URLs into text chunks. Never raises on a bad source."""
    chunks: list[dict[str, Any]] = []
    for src in sources:
        src = str(src).strip()
        if not src:
            continue
        if src.startswith(("http://", "https://")):
            chunks.extend(_chunk(_fetch_url(src), src))
            continue
        # SECURITY: Enforce strict containment inside base_dir (reject absolute paths & .. traversal)
        from backend.security import safe_subpath

        if Path(src).is_absolute():
            logger.warning("[INGEST] SECURITY: Absolute path rejected in knowledge_sources: %s", src)
            continue
        base_resolved = base_dir.resolve()
        if any(c in src for c in "*?["):
            if ".." in Path(src).parts:
                logger.warning("[INGEST] SECURITY: Path traversal rejected in glob: %s", src)
                continue
            candidates = [p for p in sorted(base_resolved.glob(src)) if p.resolve().is_relative_to(base_resolved)]
        else:
            target = safe_subpath(base_resolved, src)
            candidates = [target] if target else []
        for path in candidates:
            if path.is_file():
                chunks.extend(_chunk(_read_file(path), path.name))
    logger.info("[INGEST] %d chunks from %d sources", len(chunks), len(sources))
    return chunks
