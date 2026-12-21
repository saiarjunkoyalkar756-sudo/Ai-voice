"""Anthropic Claude LLM provider (REST + usage/cost tracking)."""
from __future__ import annotations

import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.llm_provider import BaseLLMProvider, ProviderError
from providers.manager.usage_tracker import record_usage


class AnthropicLLMProvider(BaseLLMProvider):
    name = "anthropic"
    default_model = "claude-3-5-haiku-latest"
    cost_per_1k_input_usd = 0.0008
    cost_per_1k_output_usd = 0.004

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("ANTHROPIC_API_KEY"))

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
            raise ProviderError(self.name, "ANTHROPIC_API_KEY not configured", status_code=401)
        mdl = model or self.default_model
        system_txt = "\n".join(str(m.get("content") or "") for m in messages if (m.get("role") or "").lower() == "system")
        chat_msgs = [
            {"role": "assistant" if (m.get("role") or "").lower() == "assistant" else "user", "content": str(m.get("content") or "")}
            for m in messages
            if (m.get("role") or "").lower() != "system"
        ]
        body: Dict[str, Any] = {
            "model": mdl,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "messages": chat_msgs or [{"role": "user", "content": "Hello"}],
        }
        if system_txt:
            body["system"] = system_txt
        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }
        t0 = time.monotonic()
        for attempt in range(2):
            try:
                r = httpx.post("https://api.anthropic.com/v1/messages", headers=headers, json=body, timeout=20.0)
                if r.status_code in {429, 500, 502, 503} and attempt == 0:
                    time.sleep(0.4)
                    continue
                if r.status_code >= 400:
                    raise ProviderError(self.name, f"HTTP {r.status_code}: {r.text[:200]}", status_code=r.status_code, retryable=r.status_code >= 500)
                data = r.json()
                blocks = data.get("content") or []
                text_out = "".join(str(b.get("text") or "") for b in blocks if b.get("type") == "text")
                u = data.get("usage") or {}
                in_tok = int(u.get("input_tokens") or 0)
                out_tok = int(u.get("output_tokens") or 0)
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
                "https://api.anthropic.com/v1/models",
                headers={"x-api-key": self.api_key, "anthropic-version": "2023-06-01"},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False
