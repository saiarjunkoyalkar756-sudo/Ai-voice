"""Google Gemini LLM provider (REST + usage/cost tracking)."""
from __future__ import annotations

import logging
import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.llm_provider import BaseLLMProvider, ProviderError
from providers.manager.usage_tracker import record_usage

logger = logging.getLogger("voicely.providers.llm.gemini")


class GeminiLLMProvider(BaseLLMProvider):
    name = "gemini"
    default_model = "gemini-flash-latest"
    cost_per_1k_input_usd = 0.00015
    cost_per_1k_output_usd = 0.0006

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))

    def capabilities(self) -> Dict[str, Any]:
        return {
            "provider": self.name,
            "default_model": self.default_model,
            "streaming": True,
            "configured": bool(self.api_key),
        }

    def generate(
        self,
        messages: List[Dict[str, str]],
        *,
        model: Optional[str] = None,
        temperature: float = 0.5,
        max_tokens: int = 512,
    ) -> Dict[str, Any]:
        if not self.api_key:
            raise ProviderError(self.name, "GEMINI_API_KEY not configured", status_code=401)
        mdl = model or os.environ.get("GEMINI_MODEL", self.default_model)
        contents = []
        system_parts = []
        for msg in messages:
            role = (msg.get("role") or "user").lower()
            text = str(msg.get("content") or "")
            if role == "system":
                system_parts.append({"text": text})
            else:
                contents.append({"role": "model" if role == "assistant" else "user", "parts": [{"text": text}]})
        body: Dict[str, Any] = {
            "contents": contents or [{"role": "user", "parts": [{"text": "Hello"}]}],
            "generationConfig": {"temperature": temperature, "maxOutputTokens": max_tokens},
        }
        if system_parts:
            body["systemInstruction"] = {"parts": system_parts}

        t0 = time.monotonic()
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{mdl}:generateContent"
        for attempt in range(2):
            try:
                r = httpx.post(url, params={"key": self.api_key}, json=body, timeout=20.0)
                if r.status_code in {429, 500, 502, 503} and attempt == 0:
                    time.sleep(0.4)
                    continue
                if r.status_code >= 400:
                    raise ProviderError(self.name, f"HTTP {r.status_code}: {r.text[:200]}", status_code=r.status_code, retryable=r.status_code >= 500)
                data = r.json()
                cands = data.get("candidates") or []
                parts = ((cands[0].get("content") or {}).get("parts") or []) if cands else []
                text_out = "".join(str(p.get("text") or "") for p in parts)
                meta = data.get("usageMetadata") or {}
                in_tok = int(meta.get("promptTokenCount") or 0)
                out_tok = int(meta.get("candidatesTokenCount") or 0)
                latency_ms = int((time.monotonic() - t0) * 1000)
                cost = self.estimate_cost_usd(in_tok, out_tok)
                record_usage(self.name, "llm", in_tok + out_tok, latency_ms=latency_ms, cost_usd=cost)
                return {
                    "text": text_out,
                    "model": mdl,
                    "usage": {"input_tokens": in_tok, "output_tokens": out_tok},
                    "cost_usd": cost,
                    "latency_ms": latency_ms,
                }
            except ProviderError:
                raise
            except httpx.HTTPError as exc:
                if attempt == 0:
                    time.sleep(0.3)
                    continue
                raise ProviderError(self.name, str(exc), retryable=True) from exc
        raise ProviderError(self.name, "Exhausted retries", retryable=True)

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.get(
                "https://generativelanguage.googleapis.com/v1beta/models",
                params={"key": self.api_key},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False
