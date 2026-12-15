"""Tenant-scoped Knowledge Base & Training router with private storage, SSRF-safe URL ingest, and citations."""
from __future__ import annotations

import base64
from datetime import datetime, timezone
import hashlib
import hmac
import io
import os
from pathlib import Path
import re
import threading
import uuid
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from pydantic import BaseModel

from backend.security import safe_http_get, safe_subpath
from backend.supabase_store import get_saas_supabase, rows as sb_rows
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext

ALLOWED_TYPES = {"pdf", "docx", "txt", "csv", "url"}
MAX_FILE_BYTES = 10 * 1024 * 1024
PRIVATE_KB_ROOT = Path(__file__).resolve().parent.parent.parent / "data" / "kb_private"

router = APIRouter(prefix="/api/v2/knowledge", tags=["knowledge-v2"])


def _extract_text(source_type: str, raw_bytes: bytes) -> str:
    if source_type in {"txt", "csv"}:
        return raw_bytes.decode("utf-8", errors="replace")
    if source_type == "pdf":
        try:
            from pypdf import PdfReader  # type: ignore

            reader = PdfReader(io.BytesIO(raw_bytes))
            return "\n\n".join((p.extract_text() or "") for p in reader.pages)
        except Exception:
            return raw_bytes.decode("utf-8", errors="ignore")
    if source_type == "docx":
        try:
            import docx  # type: ignore

            doc = docx.Document(io.BytesIO(raw_bytes))
            return "\n\n".join(p.text for p in doc.paragraphs if p.text.strip())
        except Exception:
            return raw_bytes.decode("utf-8", errors="ignore")
    return raw_bytes.decode("utf-8", errors="replace")


def _malware_scan_clean(raw_bytes: bytes, source_type: str) -> tuple[bool, str]:
    """Basic signature / EICAR / executable-header scan hook."""
    if b"EICAR-STANDARD-ANTIVIRUS-TEST-FILE" in raw_bytes:
        return False, "Malware signature detected (EICAR)"
    if source_type != "txt" and raw_bytes[:2] == b"MZ":
        return False, "Executable binaries are not allowed"
    return True, "clean"


HALLUCINATION_GUARD = (
    "Answer strictly based on the provided context. "
    "If the answer cannot be deduced from the context, state that you do not have sufficient information."
)


def _tokenize_words(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9]+", (text or "").lower())


def _estimate_tokens(text: str) -> int:
    words = len(re.findall(r"\S+", text or ""))
    return max(1, int(round(words * 1.25))) if words else 0


def _tail_overlap(text: str, overlap_tokens: int) -> str:
    if overlap_tokens <= 0 or not text:
        return ""
    words = re.findall(r"\S+", text)
    keep = max(1, int(round(overlap_tokens / 1.25)))
    if len(words) <= keep:
        return text.strip()
    return " ".join(words[-keep:]).strip()


def _extract_sections(text: str, default_heading: str) -> list[tuple[str, str]]:
    """Split text into (heading, paragraph) units along markdown/section headings and blank lines."""
    clean = re.sub(r"\r\n?", "\n", text or "")
    clean = re.sub(r"\n{3,}", "\n\n", clean).strip()
    if not clean:
        return []
    blocks = [b.strip() for b in clean.split("\n\n") if b.strip()]
    units: list[tuple[str, str]] = []
    heading = default_heading or "Overview"
    for blk in blocks:
        lines = blk.splitlines()
        first = lines[0].strip()
        m_md = re.match(r"^#{1,6}\s+(.+)$", first)
        m_colon = re.match(r"^([A-Z][A-Za-z0-9 &/\-]{2,48}):$", first)
        if m_md:
            heading = m_md.group(1).strip()
            rest = "\n".join(lines[1:]).strip()
            if rest:
                units.append((heading, rest))
            continue
        if m_colon:
            heading = m_colon.group(1).strip()
            rest = "\n".join(lines[1:]).strip()
            if rest:
                units.append((heading, rest))
            continue
        units.append((heading, blk))
    if not units:
        units.append((heading, clean))
    return units


def _split_oversized_paragraph(para: str, max_tokens: int) -> list[str]:
    if _estimate_tokens(para) <= max_tokens:
        return [para]
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", para) if s.strip()]
    if len(sentences) <= 1:
        words = para.split()
        max_words = max(40, int(max_tokens / 1.25))
        return [" ".join(words[i : i + max_words]) for i in range(0, len(words), max_words)]
    parts: list[str] = []
    cur: list[str] = []
    cur_toks = 0
    for s in sentences:
        t = _estimate_tokens(s)
        if cur and cur_toks + t > max_tokens:
            parts.append(" ".join(cur))
            cur = [s]
            cur_toks = t
        else:
            cur.append(s)
            cur_toks += t
    if cur:
        parts.append(" ".join(cur))
    return parts


def _chunk_text(
    text: str,
    title: str,
    *,
    chunk_size: int | None = None,
    min_tokens: int = 400,
    max_tokens: int = 600,
    overlap_tokens: int = 50,
) -> list[dict[str, Any]]:
    """Semantic chunking on headings and logical paragraphs (400-600 tokens, 50-token overlap)."""
    target_min = max(120, min_tokens)
    target_max = max(target_min + 50, max_tokens)
    if chunk_size is not None:
        # Preserve optional char hint while keeping token-bounded chunks.
        approx_tok = max(150, int(chunk_size / 4))
        target_max = max(target_max, approx_tok)
    units = _extract_sections(text, title)
    if not units:
        return []

    expanded: list[tuple[str, str]] = []
    for hd, para in units:
        for piece in _split_oversized_paragraph(para, target_max):
            expanded.append((hd, piece))

    chunks: list[dict[str, Any]] = []
    buf_paras: list[str] = []
    buf_heading = expanded[0][0]
    buf_tokens = 0
    idx = 0

    def _flush() -> None:
        nonlocal idx, buf_paras, buf_tokens
        joined = "\n\n".join(p for p in buf_paras if p).strip()
        if not joined:
            return
        chunks.append(
            {
                "index": idx,
                "title": title,
                "heading": buf_heading,
                "token_count": _estimate_tokens(joined),
                "content": joined,
            }
        )
        idx += 1

    for hd, para in expanded:
        p_toks = _estimate_tokens(para)
        heading_changed = hd != buf_heading and buf_tokens >= target_min
        would_overflow = bool(buf_paras) and (buf_tokens + p_toks > target_max)
        if heading_changed or would_overflow:
            prev_text = "\n\n".join(buf_paras)
            _flush()
            overlap = _tail_overlap(prev_text, overlap_tokens) if overlap_tokens > 0 else ""
            buf_paras = [overlap, para] if overlap else [para]
            buf_heading = hd
            buf_tokens = _estimate_tokens("\n\n".join(buf_paras))
        else:
            if not buf_paras:
                buf_heading = hd
            buf_paras.append(para)
            buf_tokens += p_toks

    if buf_paras:
        _flush()
    return chunks


def _rerank_candidates(
    query_text: str,
    candidates: list[dict[str, Any]],
    *,
    limit: int = 5,
) -> tuple[list[dict[str, Any]], str]:
    """Stage-2 reranking of top-20 vector/BM25 candidates to true top-5 context windows."""
    if not candidates:
        return [], "hybrid_bm25_cross_rerank"

    cohere_key = os.environ.get("COHERE_API_KEY", "").strip()
    if cohere_key:
        try:
            docs_payload = [
                f"{c.get('heading') or c.get('title')}: {c.get('excerpt', '')}"
                for c in candidates
            ]
            resp = httpx.post(
                "https://api.cohere.com/v2/rerank",
                headers={
                    "Authorization": f"Bearer {cohere_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": os.environ.get("COHERE_RERANK_MODEL", "rerank-v3.5"),
                    "query": query_text,
                    "documents": docs_payload,
                    "top_n": min(limit, len(candidates)),
                },
                timeout=4.0,
            )
            if resp.status_code == 200:
                results = (resp.json() or {}).get("results") or []
                reranked: list[dict[str, Any]] = []
                for item in results:
                    c_idx = int(item.get("index", -1))
                    if 0 <= c_idx < len(candidates):
                        row = dict(candidates[c_idx])
                        row["rerank_score"] = round(float(item.get("relevance_score", 0.0)), 4)
                        reranked.append(row)
                if reranked:
                    return reranked[:limit], "cohere_rerank"
        except Exception:
            pass

    q_terms = [t for t in _tokenize_words(query_text) if len(t) >= 2]
    q_bigrams = [f"{q_terms[i]} {q_terms[i + 1]}" for i in range(len(q_terms) - 1)]
    q_phrase = " ".join(q_terms)
    max_stage1 = max(float(c.get("score") or 1.0) for c in candidates) or 1.0

    rescored: list[dict[str, Any]] = []
    for cand in candidates:
        content = str(cand.get("excerpt") or "")
        heading = str(cand.get("heading") or cand.get("title") or "")
        content_l = content.lower()
        heading_l = heading.lower()

        bm25_norm = float(cand.get("score") or 0.0) / max_stage1
        unique_hits = sum(1 for t in set(q_terms) if t in content_l)
        coverage = (unique_hits / max(len(set(q_terms)), 1)) if q_terms else 1.0
        bigram_hits = sum(1 for bg in q_bigrams if bg in content_l)
        bigram_score = (bigram_hits / max(len(q_bigrams), 1)) if q_bigrams else 0.0
        exact_boost = 0.25 if (q_phrase and len(q_terms) >= 2 and q_phrase in content_l) else 0.0
        heading_boost = 0.2 if any(t in heading_l for t in set(q_terms)) else 0.0

        rerank_score = round(
            min(1.0, 0.40 * bm25_norm + 0.30 * coverage + 0.15 * bigram_score + exact_boost + heading_boost),
            4,
        )
        row = dict(cand)
        row["rerank_score"] = rerank_score
        rescored.append(row)

    rescored.sort(key=lambda r: (r["rerank_score"], r["score"]), reverse=True)
    return rescored[:limit], "hybrid_bm25_cross_rerank"


class KnowledgeStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._docs: dict[str, dict[str, Any]] = {}

    def _storage_path(self, org_id: str, storage_key: str) -> Path | None:
        org_dir = PRIVATE_KB_ROOT / re.sub(r"[^a-zA-Z0-9_-]", "_", org_id)
        return safe_subpath(org_dir, storage_key)

    def add_document(
        self,
        *,
        org_id: str,
        title: str,
        source_type: str,
        raw_bytes: bytes,
        agent_id: str | None = None,
        source_uri: str = "",
        created_by: str = "",
    ) -> dict[str, Any]:
        stype = source_type.strip().lower()
        if stype not in ALLOWED_TYPES:
            raise ValueError(f"Unsupported type '{stype}'. Allowed: {sorted(ALLOWED_TYPES)}")
        if len(raw_bytes) > MAX_FILE_BYTES:
            raise ValueError("Document exceeds 10 MB limit")
        clean_ok, scan_reason = _malware_scan_clean(raw_bytes, stype)
        if not clean_ok:
            raise ValueError(scan_reason)

        doc_id = str(uuid.uuid4())
        safe_title = re.sub(r"[^\w.\- ]+", "_", title.strip() or f"doc-{doc_id[:8]}")[:120]
        storage_key = f"{doc_id}_{re.sub(r'[^a-zA-Z0-9._-]', '_', safe_title)}"
        extracted = _extract_text(stype, raw_bytes)
        chunks = _chunk_text(extracted, safe_title)

        dest = self._storage_path(org_id, storage_key)
        if dest is not None:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(raw_bytes)

        now = datetime.now(timezone.utc).isoformat()
        doc = {
            "id": doc_id,
            "org_id": org_id,
            "agent_id": agent_id or None,
            "title": safe_title,
            "source_type": stype,
            "source_uri": source_uri,
            "storage_key": storage_key,
            "file_size_bytes": len(raw_bytes),
            "status": "indexed" if chunks else "failed",
            "chunk_count": len(chunks),
            "chunks_json": chunks,
            "error_message": "" if chunks else "No extractable text found",
            "created_by": created_by,
            "created_at": now,
            "updated_at": now,
        }
        sb = get_saas_supabase()
        if sb:
            try:
                sb.table("kb_documents").insert(doc).execute()
            except Exception:
                pass
        with self._lock:
            self._docs[doc_id] = doc
        return {k: v for k, v in doc.items() if k != "chunks_json"}

    def list_documents(self, org_id: str, *, agent_id: str | None = None, include_archived: bool = False) -> list[dict[str, Any]]:
        docs: dict[str, dict[str, Any]] = {}
        sb = get_saas_supabase()
        if sb:
            try:
                q = sb.table("kb_documents").select("id,org_id,agent_id,title,source_type,source_uri,storage_key,file_size_bytes,status,chunk_count,error_message,created_by,created_at,updated_at").eq("org_id", org_id)
                for r in sb_rows(q.execute()):
                    docs[str(r["id"])] = r
            except Exception:
                pass
        with self._lock:
            for d in self._docs.values():
                if d["org_id"] == org_id:
                    docs[d["id"]] = {k: v for k, v in d.items() if k != "chunks_json"}
        items = list(docs.values())
        if agent_id:
            items = [d for d in items if d.get("agent_id") in (agent_id, None, "")]
        if not include_archived:
            items = [d for d in items if d.get("status") != "archived"]
        items.sort(key=lambda r: str(r.get("created_at") or ""), reverse=True)
        return items

    def get_document(self, org_id: str, doc_id: str) -> dict[str, Any] | None:
        with self._lock:
            d = self._docs.get(doc_id)
            if d and d["org_id"] == org_id:
                return dict(d)
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("kb_documents").select("*").eq("org_id", org_id).eq("id", doc_id).limit(1).execute()
                found = sb_rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        return None

    def delete_or_archive(self, org_id: str, doc_id: str, *, archive: bool = False) -> bool:
        doc = self.get_document(org_id, doc_id)
        if not doc:
            return False
        sb = get_saas_supabase()
        if archive:
            with self._lock:
                if doc_id in self._docs:
                    self._docs[doc_id]["status"] = "archived"
            if sb:
                try:
                    sb.table("kb_documents").update({"status": "archived"}).eq("org_id", org_id).eq("id", doc_id).execute()
                except Exception:
                    pass
            return True
        dest = self._storage_path(org_id, doc.get("storage_key", ""))
        if dest and dest.is_file():
            dest.unlink(missing_ok=True)
        with self._lock:
            self._docs.pop(doc_id, None)
        if sb:
            try:
                sb.table("kb_documents").delete().eq("org_id", org_id).eq("id", doc_id).execute()
            except Exception:
                pass
        return True

    def reprocess(self, org_id: str, doc_id: str) -> dict[str, Any] | None:
        doc = self.get_document(org_id, doc_id)
        if not doc:
            return None
        dest = self._storage_path(org_id, doc.get("storage_key", ""))
        if dest and dest.is_file():
            raw_bytes = dest.read_bytes()
            chunks = _chunk_text(_extract_text(doc["source_type"], raw_bytes), doc["title"])
        else:
            chunks = list(doc.get("chunks_json") or [])
        now = datetime.now(timezone.utc).isoformat()
        sb = get_saas_supabase()
        with self._lock:
            if doc_id in self._docs:
                self._docs[doc_id]["chunks_json"] = chunks
                self._docs[doc_id]["chunk_count"] = len(chunks)
                self._docs[doc_id]["status"] = "indexed" if chunks else "failed"
                self._docs[doc_id]["updated_at"] = now
        if sb:
            try:
                sb.table("kb_documents").update(
                    {
                        "chunks_json": chunks,
                        "chunk_count": len(chunks),
                        "status": "indexed" if chunks else "failed",
                        "updated_at": now,
                    }
                ).eq("org_id", org_id).eq("id", doc_id).execute()
            except Exception:
                pass
        return {k: v for k, v in (self.get_document(org_id, doc_id) or doc).items() if k != "chunks_json"}

    def search(
        self,
        org_id: str,
        query_text: str,
        *,
        agent_id: str | None = None,
        limit: int = 5,
        candidate_k: int = 20,
    ) -> dict[str, Any]:
        import math

        terms = [t for t in _tokenize_words(query_text) if len(t) >= 2]
        candidates: list[dict[str, Any]] = []
        with self._lock:
            docs = [d for d in self._docs.values() if d["org_id"] == org_id and d.get("status") == "indexed"]
        if not docs:
            for meta in self.list_documents(org_id, agent_id=agent_id):
                full = self.get_document(org_id, str(meta["id"]))
                if full and full.get("status") == "indexed":
                    docs.append(full)

        all_chunks: list[tuple[dict[str, Any], dict[str, Any]]] = []
        for d in docs:
            if agent_id and d.get("agent_id") not in (agent_id, None, ""):
                continue
            for chunk in d.get("chunks_json") or []:
                all_chunks.append((d, chunk))

        n_chunks = max(len(all_chunks), 1)
        doc_freq: dict[str, int] = {}
        for t in set(terms):
            doc_freq[t] = sum(
                1
                for d, ch in all_chunks
                if t in f"{d.get('title', '')} {ch.get('heading', '')} {ch.get('content', '')}".lower()
            )

        for d, chunk in all_chunks:
            text_l = str(chunk.get("content") or "").lower()
            heading = str(chunk.get("heading") or d.get("title") or "")
            meta_l = f"{d.get('title', '')} {heading}".lower()
            if not terms:
                score = 1.0
            else:
                bm25_sum = 0.0
                chunk_len = max(len(text_l.split()), 1)
                for t in terms:
                    tf = text_l.count(t) + (1.5 * meta_l.count(t))
                    if tf <= 0:
                        continue
                    idf = math.log(1.0 + (n_chunks - doc_freq.get(t, 0) + 0.5) / (doc_freq.get(t, 0) + 0.5))
                    bm25_sum += idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * (chunk_len / 180.0))))
                score = round(bm25_sum, 4)

            if score > 0:
                candidates.append(
                    {
                        "doc_id": d["id"],
                        "title": d["title"],
                        "heading": heading,
                        "chunk_index": chunk.get("index", 0),
                        "token_count": chunk.get("token_count") or _estimate_tokens(chunk.get("content", "")),
                        "citation": f"{d['title']} > {heading} (#{chunk.get('index', 0)})",
                        "score": score,
                        "excerpt": chunk.get("content", ""),
                        "agent_id": d.get("agent_id"),
                    }
                )

        candidates.sort(key=lambda c: c["score"], reverse=True)
        top_candidates = candidates[: max(candidate_k, limit)]
        hits, strategy = _rerank_candidates(query_text, top_candidates, limit=min(limit, 20))
        context_block = "\n\n".join(
            f"[{h['citation']}]\n{h['excerpt']}" for h in hits
        )
        return {
            "query": query_text,
            "grounding_available": bool(hits),
            "retrieval_strategy": strategy,
            "candidate_count": len(top_candidates),
            "hallucination_guard": HALLUCINATION_GUARD,
            "context_block": context_block,
            "hits": hits,
            "guidance": (
                "Grounded snippets reranked from top candidates with source citations. " + HALLUCINATION_GUARD
                if hits
                else "No matching knowledge found. " + HALLUCINATION_GUARD
            ),
        }

    def build_agent_grounding_block(
        self,
        org_id: str,
        agent_id: str | None,
        *,
        query: str = "",
        limit: int = 5,
    ) -> dict[str, Any]:
        """Compile compressed top-5 RAG context + hallucination guard for voice/demo prompt injection."""
        res = self.search(org_id, query or "overview pricing services contact", agent_id=agent_id, limit=limit)
        if not res["grounding_available"]:
            return {
                "grounding_available": False,
                "hallucination_guard": HALLUCINATION_GUARD,
                "prompt_block": f"KNOWLEDGE GROUNDING RULE:\n{HALLUCINATION_GUARD}",
                "citations": [],
            }
        return {
            "grounding_available": True,
            "hallucination_guard": HALLUCINATION_GUARD,
            "prompt_block": (
                f"KNOWLEDGE BASE CONTEXT (TOP {len(res['hits'])} RERANKED):\n"
                f"{res['context_block']}\n\n"
                f"STRICT GROUNDING RULE:\n{HALLUCINATION_GUARD}"
            ),
            "citations": [h["citation"] for h in res["hits"]],
        }

    def read_bytes(self, org_id: str, doc_id: str) -> tuple[dict[str, Any], bytes] | None:
        doc = self.get_document(org_id, doc_id)
        if not doc:
            return None
        dest = self._storage_path(org_id, doc.get("storage_key", ""))
        if not dest or not dest.is_file():
            text = "\n\n".join(c.get("content", "") for c in (doc.get("chunks_json") or []))
            return doc, text.encode("utf-8")
        return doc, dest.read_bytes()


knowledge_store = KnowledgeStore()


def _sign_download(org_id: str, doc_id: str, exp: int) -> str:
    secret = os.environ.get("JWT_SECRET", "voicely-kb-signing").encode("utf-8")
    return hmac.new(secret, f"{org_id}:{doc_id}:{exp}".encode("utf-8"), hashlib.sha256).hexdigest()[:24]


class UploadKnowledgeBody(BaseModel):
    title: str
    source_type: str = "txt"
    content: str = ""
    content_base64: str = ""
    agent_id: str | None = None


class UrlKnowledgeBody(BaseModel):
    url: str
    title: str = ""
    agent_id: str | None = None


class SearchKnowledgeBody(BaseModel):
    query: str
    agent_id: str | None = None
    limit: int = 5


@router.get("")
async def list_kb_route(
    agent_id: str | None = Query(default=None),
    include_archived: bool = Query(default=False),
    ctx: AuthContext = Depends(require_org_context),
):
    docs = knowledge_store.list_documents(str(ctx.org_id or ""), agent_id=agent_id, include_archived=include_archived)
    return {"documents": docs, "count": len(docs)}


@router.post("/upload", status_code=201)
async def upload_kb_route(
    body: UploadKnowledgeBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    if body.content_base64:
        try:
            raw_bytes = base64.b64decode(body.content_base64, validate=True)
        except Exception as exc:
            raise HTTPException(status_code=400, detail="Invalid base64 document payload") from exc
    elif body.content:
        raw_bytes = body.content.encode("utf-8")
    else:
        raise HTTPException(status_code=400, detail="Provide content or content_base64")
    try:
        doc = knowledge_store.add_document(
            org_id=str(ctx.org_id or ""),
            title=body.title,
            source_type=body.source_type,
            raw_bytes=raw_bytes,
            agent_id=body.agent_id,
            created_by=ctx.email,
        )
        return {"document": doc}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/url", status_code=201)
async def ingest_kb_url_route(
    body: UrlKnowledgeBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    raw_domains = os.environ.get("KB_ALLOWED_DOMAINS", "").strip()
    allowed = {d.strip().lower() for d in raw_domains.split(",") if d.strip()} if raw_domains else None
    try:
        resp = safe_http_get(body.url.strip(), timeout=15.0, max_redirects=3, allowed_domains=allowed)
        resp.raise_for_status()
        text = re.sub(r"<[^>]+>", " ", resp.text or "")
        doc = knowledge_store.add_document(
            org_id=str(ctx.org_id or ""),
            title=body.title.strip() or body.url.strip()[:80],
            source_type="url",
            raw_bytes=text.encode("utf-8"),
            agent_id=body.agent_id,
            source_uri=body.url.strip(),
            created_by=ctx.email,
        )
        return {"document": doc}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"URL ingestion failed: {exc}") from exc


@router.post("/search")
async def search_kb_route(
    body: SearchKnowledgeBody,
    ctx: AuthContext = Depends(require_org_context),
):
    return knowledge_store.search(str(ctx.org_id or ""), body.query, agent_id=body.agent_id, limit=min(body.limit, 20))


@router.post("/{doc_id}/reprocess")
async def reprocess_kb_route(
    doc_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    doc = knowledge_store.reprocess(str(ctx.org_id or ""), doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"document": doc}


@router.get("/{doc_id}/download")
async def download_kb_route(
    doc_id: str,
    ctx: AuthContext = Depends(require_org_context),
):
    found = knowledge_store.read_bytes(str(ctx.org_id or ""), doc_id)
    if not found:
        raise HTTPException(status_code=404, detail="Document not found")
    doc, payload = found
    exp = int(datetime.now(timezone.utc).timestamp()) + 300
    sig = _sign_download(str(ctx.org_id or ""), doc_id, exp)
    return Response(
        content=payload,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{doc["title"]}"',
            "X-Signed-Exp": str(exp),
            "X-Signed-Sig": sig,
        },
    )


@router.delete("/{doc_id}")
async def delete_kb_route(
    doc_id: str,
    archive: bool = Query(default=False),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not knowledge_store.delete_or_archive(str(ctx.org_id or ""), doc_id, archive=archive):
        raise HTTPException(status_code=404, detail="Document not found")
    return {"deleted": not archive, "archived": archive, "doc_id": doc_id}
