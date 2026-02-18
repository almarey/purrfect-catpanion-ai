# 🤖 Alma Bot — RAG-Powered Protocol Q&A

**Model:** Claude Haiku 4.5 | **Pattern:** RAG | **MCP:** Discord, Google Drive

Alma is a Discord bot that answers volunteer questions about rescue protocols,
medical procedures, and operational guidelines — instantly, 24/7, without
requiring a coordinator to respond.

---

## How It Works

```
Volunteer asks: "What do I do if a new cat won't eat?"
        │
        ▼
1. RETRIEVE — Search vector DB for relevant protocol chunks
        │       (chunks from Alma's Discord messages + protocol docs)
        ▼
2. AUGMENT — Build a prompt: [system] + [retrieved chunks] + [question]
        │
        ▼
3. GENERATE — Claude Haiku reads context, generates cited answer
        │
        ▼
Volunteer gets: "According to Alma's protocol from March 2024:
                Force feeding is not recommended in the first 48hrs.
                Offer wet food warmed to body temperature..."
```

This is **RAG: Retrieval-Augmented Generation** — the most important
pattern in practical AI development. Instead of Claude relying on training
data, it reads *your* actual documents at inference time.

---

## 💡 Learning: Why RAG Instead of Fine-Tuning?

A common beginner question: "Why not just fine-tune Claude on our protocols?"

| | RAG | Fine-tuning |
|---|---|---|
| Update knowledge | Edit a document, re-index | Retrain the model |
| Cost | Cheap (embedding + retrieval) | Expensive ($$$) |
| Transparency | You can see what was retrieved | Black box |
| Hallucination risk | Low (grounded in retrieved text) | Higher |
| Best for | Factual Q&A over documents | Style/behavior changes |

**Rule of thumb:** Use RAG for knowledge. Use fine-tuning for personality/style.
For Alma, RAG is the right call — protocols change, and you need to see sources.

---

## Files to Build (ask Claude Code to help with each)

```
alma-bot/
├── main.py          # Discord bot entry point — start here
├── ingest.py        # Index Discord history + docs into ChromaDB
├── rag.py           # Chunk → embed → store → retrieve logic
├── bot.py           # Message handler: Discord event → Claude → response
└── README.md        # This file
```

---

## Key Code Patterns

### The RAG retrieval call
```python
# In rag.py
def retrieve(query: str, n_results: int = 5) -> list[str]:
    """Find the most relevant protocol chunks for a question."""
    results = collection.query(
        query_texts=[query],
        n_results=n_results
    )
    return results["documents"][0]  # List of relevant text chunks
```

### Calling Claude with retrieved context
```python
# In bot.py
from shared.utils.claude_client import CatRescueClaudeClient, HAIKU

client = CatRescueClaudeClient()

def answer_question(question: str, context_chunks: list[str]) -> str:
    context = "\n\n---\n\n".join(context_chunks)

    response = client.call(
        model=HAIKU,          # Cheap + fast — perfect for Q&A
        system=SYSTEM_PROMPT, # In shared/prompts/alma_system.txt
        messages=[{
            "role": "user",
            "content": f"Context from protocols:\n{context}\n\nQuestion: {question}"
        }],
        max_tokens=512,
        use_cache=True   # Cache the system prompt — 90% cheaper
    )
    return client.extract_text(response)
```

---

## Prompt Caching — Why It Matters Here

The Alma bot runs 24/7 and gets asked many questions per day.
The system prompt + protocol knowledge base = ~20,000 tokens.

**Without caching:** Each question pays 20,000 input tokens × $0.000001/token = $0.02
**With caching:** First call: $0.025 (write). Every subsequent call: $0.002 (read).

At 100 questions/day: **$2/day without caching → $0.20/day with caching**.
That's a 90% cost reduction for turning on one flag.

---

## Getting Started with Claude Code

```bash
cd agents/alma-bot
claude
```

Prompt to start:
> "I'm building a Discord bot that uses RAG to answer questions about
> cat rescue protocols. The docs are in a Google Drive folder. Help me
> build main.py with a Discord client that listens for @Alma mentions
> and routes them to a RAG pipeline. Use the shared claude_client.py
> from the utils folder."
