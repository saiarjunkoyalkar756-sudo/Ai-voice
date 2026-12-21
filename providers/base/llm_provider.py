"""Base protocol and normalized error/capability contract for LLM providers."""
from __future__ import annotations

from typing import Any, AsyncIterator, Dict, List, Optional, Protocol


class ProviderError(RuntimeError):
    """Normalized provider exception with HTTP status and retryability metadata."""

    def __init__(
        self,
        provider: str,
        message: str,
        *,
        status_code: int | None = None,
        retryable: bool = False,
    ) -> None:
        self.provider = provider
        self.status_code = status_code
        self.retryable = retryable
        super().__init__(f"[{provider}] {message}")


class LLMProvider(Protocol):
    name: str

    def generate(
        self,
        messages: List[Dict[str, str]],
        *,
        model: Optional[str] = None,
        temperature: float = 0.5,
        max_tokens: int = 512,
    ) -> Dict[str, Any]: ...

    async def stream_generate(
        self,
        messages: List[Dict[str, str]],
        *,
        model: Optional[str] = None,
        temperature: float = 0.5,
        max_tokens: int = 512,
    ) -> AsyncIterator[str]: ...

    def capabilities(self) -> Dict[str, Any]: ...

    def health_check(self) -> bool: ...


class BaseLLMProvider:
    name: str = "base"
    default_model: str = ""
    cost_per_1k_input_usd: float = 0.0
    cost_per_1k_output_usd: float = 0.0

    def __init__(self, api_key: Optional[str] = None) -> None:
        self.api_key = (api_key or "").strip()

    def generate(
        self,
        messages: List[Dict[str, str]],
        *,
        model: Optional[str] = None,
        temperature: float = 0.5,
        max_tokens: int = 512,
    ) -> Dict[str, Any]:
        return {"text": "", "model": model or self.default_model, "usage": {"input_tokens": 0, "output_tokens": 0}}

    async def stream_generate(
        self,
        messages: List[Dict[str, str]],
        *,
        model: Optional[str] = None,
        temperature: float = 0.5,
        max_tokens: int = 512,
    ) -> AsyncIterator[str]:
        res = self.generate(messages, model=model, temperature=temperature, max_tokens=max_tokens)
        if res.get("text"):
            yield str(res["text"])

    def estimate_cost_usd(self, input_tokens: int, output_tokens: int) -> float:
        return round(
            (max(0, input_tokens) / 1000.0) * self.cost_per_1k_input_usd
            + (max(0, output_tokens) / 1000.0) * self.cost_per_1k_output_usd,
            6,
        )

    def capabilities(self) -> Dict[str, Any]:
        return {
            "provider": self.name,
            "default_model": self.default_model,
            "streaming": False,
            "configured": bool(self.api_key),
        }

    def health_check(self) -> bool:
        return bool(self.api_key)
