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


def _chunk_text(text: str, title: str, *, chunk_size: int = 700) -> list[dict[str, Any]]:
    clean = re.sub(r"\s+\n", "\n", re.sub(r"\n{3,}", "\n\n", text or "")).strip()
    if not clean:
        return []
    chunks: list[dict[str, Any]] = []
    pos = 0
    idx = 0
    while pos < len(clean):
        snippet = clean[pos : pos + chunk_size].strip()
        if snippet:
            chunks.append({"index": idx, "title": title, "content": snippet})
            idx += 1
        pos += max(chunk_size - 80, 100)
    return chunks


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
        with self._lock:
            if doc_id in self._docs:
                self._docs[doc_id]["chunks_json"] = chunks
                self._docs[doc_id]["chunk_count"] = len(chunks)
                self._docs[doc_id]["status"] = "indexed" if chunks else "failed"
                self._docs[doc_id]["updated_at"] = now
        return {k: v for k, v in (self.get_document(org_id, doc_id) or doc).items() if k != "chunks_json"}

    def search(self, org_id: str, query_text: str, *, agent_id: str | None = None, limit: int = 5) -> dict[str, Any]:
        terms = [t for t in re.findall(r"[a-zA-Z0-9]{2,}", query_text.lower())]
        candidates: list[dict[str, Any]] = []
        with self._lock:
            docs = [d for d in self._docs.values() if d["org_id"] == org_id and d.get("status") == "indexed"]
        if not docs:
            for meta in self.list_documents(org_id, agent_id=agent_id):
                full = self.get_document(org_id, str(meta["id"]))
                if full and full.get("status") == "indexed":
                    docs.append(full)
        for d in docs:
            if agent_id and d.get("agent_id") not in (agent_id, None, ""):
                continue
            for chunk in d.get("chunks_json") or []:
                text_l = str(chunk.get("content") or "").lower()
                score = sum(text_l.count(t) for t in terms) if terms else 1
                if score > 0:
                    candidates.append(
                        {
                            "doc_id": d["id"],
                            "title": d["title"],
                            "chunk_index": chunk.get("index", 0),
                            "score": score,
                            "excerpt": chunk.get("content", ""),
                            "agent_id": d.get("agent_id"),
                        }
                    )
        candidates.sort(key=lambda c: c["score"], reverse=True)
        hits = candidates[:limit]
        return {
            "query": query_text,
            "grounding_available": bool(hits),
            "hits": hits,
            "guidance": (
                "Grounded snippets returned with source citations."
                if hits
                else "No matching knowledge found. Agent should tell the caller it needs to verify or escalate rather than guessing."
            ),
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
