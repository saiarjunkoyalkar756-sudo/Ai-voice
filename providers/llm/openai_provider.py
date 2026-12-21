"""OpenAI-compatible LLM base + Groq, OpenAI, and DeepSeek providers."""
from __future__ import annotations

import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.llm_provider import BaseLLMProvider, ProviderError
from providers.manager.usage_tracker import record_usage


class _OpenAICompatLLMProvider(BaseLLMProvider):
    base_url: str = "https://api.openai.com/v1"
    models_path: str = "/models"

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
            raise ProviderError(self.name, f"{self.name.upper()} API key not configured", status_code=401)
        mdl = model or self.default_model
        t0 = time.monotonic()
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        payload = {
            "model": mdl,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        for attempt in range(2):
            try:
                r = httpx.post(f"{self.base_url.rstrip('/')}/chat/completions", headers=headers, json=payload, timeout=20.0)
                if r.status_code in {429, 500, 502, 503} and attempt == 0:
                    time.sleep(0.4)
                    continue
                if r.status_code >= 400:
                    raise ProviderError(self.name, f"HTTP {r.status_code}: {r.text[:200]}", status_code=r.status_code, retryable=r.status_code >= 500)
                data = r.json()
                choices = data.get("choices") or []
                text_out = str(((choices[0].get("message") or {}).get("content") or "")) if choices else ""
                u = data.get("usage") or {}
                in_tok = int(u.get("prompt_tokens") or 0)
                out_tok = int(u.get("completion_tokens") or 0)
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
                f"{self.base_url.rstrip('/')}{self.models_path}",
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False


class GroqLLMProvider(_OpenAICompatLLMProvider):
    name = "groq"
    base_url = "https://api.groq.com/openai/v1"
    default_model = "openai/gpt-oss-20b"
    cost_per_1k_input_usd = 0.00059
    cost_per_1k_output_usd = 0.00079

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("GROQ_API_KEY"))


class OpenAILLMProvider(_OpenAICompatLLMProvider):
    name = "openai"
    base_url = "https://api.openai.com/v1"
    default_model = "gpt-4o-mini"
    cost_per_1k_input_usd = 0.00015
    cost_per_1k_output_usd = 0.0006

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("OPENAI_API_KEY"))


class DeepSeekLLMProvider(_OpenAICompatLLMProvider):
    name = "deepseek"
    base_url = "https://api.deepseek.com/v1"
    default_model = "deepseek-chat"
    cost_per_1k_input_usd = 0.00014
    cost_per_1k_output_usd = 0.00028

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("DEEPSEEK_API_KEY"))
