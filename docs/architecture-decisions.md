# Architecture Decision Records (ADRs)

ADRs document *why* technical decisions were made, not just *what* was decided.
This is a professional practice that demonstrates engineering maturity.

💡 **LEARNING:** In interviews, being able to explain WHY you made architectural
choices (not just what you built) is what separates good candidates from great ones.
Anthropic engineers will ask "why did you choose X over Y?" — this doc is your prep.

---

## ADR-001: Use RAG Instead of Fine-Tuning for Alma Bot

**Decision:** Retrieval-Augmented Generation over fine-tuning

**Context:** We need Alma to answer questions based on rescue-specific protocols
that change frequently (new intake procedures, updated medication guidelines, etc.)

**Options considered:**
1. Fine-tune Claude on protocol documents
2. Include all documents in every prompt (stuffing)
3. RAG — embed documents, retrieve relevant chunks at query time

**Decision rationale:**
- Fine-tuning requires retraining every time protocols change — too slow and expensive
- Context stuffing (option 2) puts 100K+ tokens in every prompt — costs ~$0.15/query
- RAG retrieves only relevant chunks (~2-5K tokens) — costs ~$0.001/query
- RAG provides source citations, reducing hallucination risk for medical questions

**Tradeoffs accepted:** RAG adds retrieval latency (~100ms) and requires maintaining
a vector database. Acceptable for a Q&A bot where accuracy > speed.

---

## ADR-002: Claude Haiku for Alma, Not Sonnet or Opus

**Decision:** Use `claude-haiku-4-5-20251001` as the default model for the Alma Q&A bot

**Context:** Alma could run hundreds of queries per day across all volunteers.

**Cost analysis (100 queries/day, ~3K input tokens each):**
| Model | Input cost | Output cost | Daily total |
|---|---|---|---|
| Haiku 4.5 | $0.001/MTok | $0.005/MTok | ~$0.35/day |
| Sonnet 4.5 | $0.003/MTok | $0.015/MTok | ~$1.05/day |
| Opus 4.6 | $0.005/MTok | $0.025/MTok | ~$1.75/day |

**Decision rationale:**
- Protocol Q&A is a structured retrieval task — Haiku handles it well
- Haiku is 3× cheaper than Sonnet for effectively the same Q&A quality
- Saved ~$255/year compared to Sonnet, meaningful for a volunteer rescue

**When to override:** If a volunteer asks a complex medical question requiring
nuanced reasoning, escalate to Sonnet. Add this logic to bot.py.

---

## ADR-003: Human-in-the-Loop for All External Writes

**Decision:** All agents that write to external systems (email sends, record updates,
financial entries, grant submissions) require explicit human approval before execution.

**Context:** AI agents making irreversible external changes create real risk —
sending the wrong email to donors, deleting a cat's medical record, submitting
an incomplete grant application.

**Implementation:**
- Agent drafts the action and presents it for review
- Human approves with ✅ reaction or explicit "approve" command
- Only then does the agent execute

**Anthropic alignment:** This mirrors Anthropic's own guidance on safe agentic systems —
minimize footprint, prefer reversible actions, support human oversight. Mentioning
this in an interview demonstrates safety-aware engineering.

---

## ADR-004: Cascade Pattern for Finance Agent

**Decision:** Use two models in the finance agent — Sonnet as worker, Opus as reviewer

**Context:** Financial reconciliation involves bulk processing (matching 200+ transactions)
plus exception handling (flagging unusual entries for review).

**Implementation:**
```
Opus orchestrator → delegates to:
  Sonnet worker: parse all invoices (bulk, structured)
  Sonnet worker: fuzzy-match transactions (bulk, structured)
  Opus reviewer: analyze flagged exceptions (complex judgment)
  Sonnet worker: draft QuickBooks entries (structured output)
```

**Decision rationale:**
- Running Opus on 200 routine transaction matches is wasteful — Sonnet is sufficient
- Opus's reasoning quality is needed only for exceptions and final review
- Estimated cost savings: ~60% vs running everything through Opus

---

## ADR-005: Prompt Caching for All System Prompts >5K Tokens

**Decision:** Enable prompt caching on all agents with system prompts over 5,000 tokens

**Context:** The Alma bot, records agent, and grants agent all have large system
prompts including mission context, protocol summaries, and output format instructions.

**Cost impact example (Alma bot, 20K-token system prompt, 100 queries/day):**
- Without cache: 100 × 20K tokens × $0.000001 = **$2.00/day**
- With cache: $0.025 (first write) + 99 × $0.002 (reads) = **$0.22/day**
- Annual savings: ~$650

**Implementation:** Add `cache_control: {"type": "ephemeral"}` to system prompt.
See `shared/utils/claude_client.py` → `CatRescueClaudeClient.call()`.
