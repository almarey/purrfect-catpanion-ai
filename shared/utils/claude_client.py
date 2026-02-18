"""
shared/utils/claude_client.py

A reusable Claude API client with best practices built in:
- Automatic retry with exponential backoff
- Token counting before calls (cost awareness)
- Structured logging for every API call
- Prompt caching support

💡 LEARNING: This pattern — wrapping the raw SDK in your own client class —
   is standard practice. It gives you one place to add logging, error handling,
   and cost tracking across ALL your agents.
"""

import os
import time
import logging
from typing import Optional
import anthropic
from tenacity import retry, stop_after_attempt, wait_exponential

logger = logging.getLogger(__name__)


class CatRescueClaudeClient:
    """
    Wrapper around the Anthropic SDK with rescue-specific defaults.
    All agents should use this client instead of instantiating anthropic.Anthropic() directly.
    """

    def __init__(self):
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError(
                "ANTHROPIC_API_KEY not set. Run: export ANTHROPIC_API_KEY=your_key"
            )
        self.client = anthropic.Anthropic(api_key=api_key)

    def count_tokens(self, model: str, messages: list, system: str = "") -> int:
        """
        Count tokens BEFORE making the actual API call.

        💡 LEARNING: Always count tokens on expensive prompts before sending.
        This is especially important for the records-agent and grants-agent
        which have large context windows.
        """
        params = {"model": model, "messages": messages}
        if system:
            params["system"] = system
        result = self.client.messages.count_tokens(**params)
        return result.input_tokens

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    def call(
        self,
        model: str,
        messages: list,
        system: str = "",
        max_tokens: int = 1024,
        tools: Optional[list] = None,
        enable_thinking: bool = False,
        thinking_budget: int = 5000,
        use_cache: bool = False,
    ) -> anthropic.types.Message:
        """
        Make a Claude API call with logging, retry, and optional features.

        Args:
            model: API model string e.g. "claude-haiku-4-5-20251001"
            messages: Conversation history
            system: System prompt
            max_tokens: Max output tokens
            tools: Tool definitions for function calling
            enable_thinking: Turn on extended thinking (Opus recommended)
            thinking_budget: Token budget for internal reasoning
            use_cache: Add cache_control to system prompt (saves 90% on re-reads)

        💡 LEARNING: The @retry decorator from tenacity automatically retries
           on API errors with exponential backoff (waits 2s, then 4s, then 8s).
           The Anthropic API occasionally returns 529 (overloaded) — this handles it.
        """
        start_time = time.time()

        # Build params
        params = {
            "model": model,
            "max_tokens": max_tokens,
            "messages": messages,
        }

        # System prompt — with optional caching
        if system:
            if use_cache:
                # Cache the system prompt — 90% cheaper on subsequent calls
                # 💡 LEARNING: Prompt caching is one of the highest-leverage
                #    optimizations available. A 50K-token system prompt costs
                #    $0.05 to write to cache, then $0.005 per read after.
                params["system"] = [
                    {
                        "type": "text",
                        "text": system,
                        "cache_control": {"type": "ephemeral"},
                    }
                ]
            else:
                params["system"] = system

        if tools:
            params["tools"] = tools

        if enable_thinking:
            params["thinking"] = {
                "type": "enabled",
                "budget_tokens": thinking_budget
            }

        # Log the call
        logger.info(
            f"Claude API call | model={model} | max_tokens={max_tokens} | "
            f"thinking={enable_thinking} | cached={use_cache}"
        )

        # Make the call
        response = self.client.messages.create(**params)

        # Log results
        elapsed = round(time.time() - start_time, 2)
        logger.info(
            f"Response received | "
            f"input_tokens={response.usage.input_tokens} | "
            f"output_tokens={response.usage.output_tokens} | "
            f"stop_reason={response.stop_reason} | "
            f"latency={elapsed}s"
        )

        return response

    def extract_text(self, response: anthropic.types.Message) -> str:
        """
        Extract the text content from a response, skipping thinking blocks.

        💡 LEARNING: When extended thinking is enabled, response.content is a list:
           [ThinkingBlock, TextBlock]
           Always use this helper instead of response.content[0].text
           to avoid breaking when thinking is on vs off.
        """
        for block in response.content:
            if block.type == "text":
                return block.text
        return ""


# ── Model constants ──────────────────────────────────────────────────────────
# 💡 LEARNING: Define model strings as constants in one place.
#    If Anthropic releases a new Haiku, you update ONE line, not 50.

HAIKU = "claude-haiku-4-5-20251001"      # Speed tier — high volume, structured tasks
SONNET = "claude-sonnet-4-5-20250929"    # Balanced — most agents default to this
OPUS = "claude-opus-4-6"                 # Flagship — orchestrators, high-stakes outputs
