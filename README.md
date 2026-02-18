# 🐱 Purrfect Catpanion — AI Agent System

> A volunteer-run cat rescue in Union City, NJ, powered by a multi-agent AI system built on **Claude's API**, **MCP (Model Context Protocol)**, and modern agentic patterns.

This repo is both a **working production system** and a **learning portfolio** — every agent demonstrates a real-world AI engineering concept.

---

## 🗺️ System Overview

```
purrfect-catpanion-ai/
├── agents/
│   ├── alma-bot/           # RAG-powered Discord Q&A (Claude Haiku 4.5)
│   ├── newsletter-agent/   # Monthly email campaign generator (Claude Sonnet 4.5)
│   ├── social-media-agent/ # Multimodal caption generator (Claude Sonnet 4.5)
│   ├── grants-agent/       # Grant discovery + application writer (Claude Opus 4.6)
│   ├── adoption-matcher/   # Conversational adopter-to-cat matching (Claude Sonnet 4.5)
│   ├── records-agent/      # Natural language rescue database interface (Claude Opus 4.6)
│   └── finance-agent/      # Invoice parsing + QuickBooks reconciliation (Sonnet + Opus)
├── shared/
│   ├── mcp/                # Reusable MCP server connection configs
│   ├── utils/              # Shared helpers: token counting, retry logic, logging
│   └── prompts/            # System prompt templates for each agent
└── docs/                   # Architecture decisions, setup guides, learnings
```

---

## 🤖 Model Selection Strategy

| Agent | Model | Why |
|---|---|---|
| Alma Q&A Bot | `claude-haiku-4-5-20251001` | High-volume, structured lookups — 3× cheaper than Sonnet |
| Newsletter | `claude-sonnet-4-5-20250929` | Writing quality matters for donor-facing content |
| Social Media | `claude-sonnet-4-5-20250929` | Multimodal (reads cat photos) + quality captions |
| Grants Agent | `claude-opus-4-6` | High-stakes persuasive writing — ROI justifies premium |
| Adoption Matcher | `claude-sonnet-4-5-20250929` | Conversational reasoning + semantic matching |
| Records Agent | `claude-opus-4-6` + extended thinking | Writes to live database — accuracy is critical |
| Finance Agent | Sonnet (worker) + Opus (reviewer) | Cascade pattern: bulk processing + exception QA |

**The Cascade Pattern:** Use Opus as orchestrator/reviewer for decisions that matter. Use Haiku/Sonnet as workers for execution. This is the most cost-efficient multi-agent architecture.

---

## 🔌 MCP Integrations

This project uses the [Model Context Protocol](https://modelcontextprotocol.io/) — Anthropic's open standard for connecting AI agents to external systems (now maintained by the Linux Foundation).

| MCP Server | Used By | Purpose |
|---|---|---|
| Google Sheets MCP | records-agent, vetting, analytics | Live read/write to rescue log |
| Google Drive MCP | finance-agent, grants-agent | Invoice archival, mission docs |
| Gmail MCP | finance-agent, newsletter-agent | Invoice extraction, email delivery |
| Discord MCP | alma-bot, records-agent, analytics | Q&A responses, digest posting |
| GitHub MCP | (this repo) | Issue tracking, PR automation |

---

## 🧠 Key AI Engineering Concepts Demonstrated

- **RAG (Retrieval-Augmented Generation)** — Alma bot indexes Discord history into a vector store and retrieves relevant chunks at inference time
- **Multi-agent orchestration** — Finance agent uses Opus as orchestrator, Sonnet/Haiku as workers
- **Tool use / function calling** — All agents use Claude's tool-use API to interact with external systems
- **Human-in-the-loop** — Grant applications, newsletter sends, and financial writes require human approval before execution
- **Prompt caching** — Long system prompts and knowledge bases are cached (90% cost reduction on re-reads)
- **Extended thinking** — Records agent uses Claude's extended thinking for complex, ambiguous commands
- **MCP primitives** — Tools (model-controlled), Resources (app-controlled), Prompts (user-controlled)

---

## 🚀 Getting Started

See [`docs/setup-guide.md`](docs/setup-guide.md) for full installation instructions.

**Quick start:**
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/purrfect-catpanion-ai.git
cd purrfect-catpanion-ai

# Install dependencies
pip install -r requirements.txt

# Set your API key
export ANTHROPIC_API_KEY=your_key_here

# Run your first agent
cd agents/alma-bot
python main.py
```

---

## 📚 Learning Resources

- [Anthropic API Docs](https://docs.anthropic.com)
- [MCP Documentation](https://modelcontextprotocol.io)
- [Anthropic Courses](https://anthropic.skilljar.com)
- [Claude Model Overview](https://docs.anthropic.com/en/about-claude/models/overview)

---

## 🐾 About Purrfect Catpanion

A volunteer-based cat rescue operating out of Union City, NJ. Every automation in this repo saves volunteer hours that go back to the cats.

*Built with Claude — Anthropic's AI assistant*
