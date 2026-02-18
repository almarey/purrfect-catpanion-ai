# 🗺️ Purrfect Catpanion — AI Project Planner

An interactive React dashboard for planning, tracking, and learning from the
Purrfect Catpanion AI agent system. Built with Claude.

---

## What It Does

The planner is a single-file React app with five tabs:

| Tab | What's inside |
|---|---|
| 🗺️ **Roadmap** | All 9 agents organized by phase, with model rationale and MCP server breakdown |
| 🤖 **Model Guide** | Current Claude model comparison (Haiku / Sonnet / Opus) with pricing, strengths, and the Cascade Pattern |
| 🔌 **MCP Guide** | The three MCP primitives, server map, and interview Q&A on MCP architecture |
| 📄 **Resume Builder** | Mark projects complete, watch your skill list grow, copy ready-made resume bullets |
| 🎤 **Anthropic Interview** | 8 technical Q&A cards covering MCP, models, agents, API, and Anthropic's mission |

---

## How to Run It

**Option 1 — Claude.ai (easiest)**
1. Go to [claude.ai](https://claude.ai)
2. Upload or paste the contents of `planner.jsx`
3. Claude renders it as an interactive artifact instantly

**Option 2 — StackBlitz**
1. Go to [stackblitz.com/fork/react](https://stackblitz.com/fork/react)
2. Replace `App.jsx` with the contents of `planner.jsx`
3. It runs live in the browser — shareable via URL

**Option 3 — Local dev**
```bash
npx create-react-app planner-local
cd planner-local
# Replace src/App.js with planner.jsx contents
npm start
```

---

## Key Things Demonstrated

This planner was itself built using Claude — it's a working example of using
AI to design AI systems. Specifically it demonstrates:

- **Model selection reasoning** — every agent has a documented rationale for
  why Haiku vs Sonnet vs Opus was chosen, grounded in real pricing data
- **MCP architecture thinking** — each project maps to specific MCP servers
  with an explanation of what the protocol buys you over a custom integration
- **Architecture Decision Records** — the thinking behind every technical choice
  is documented (see also `docs/architecture-decisions.md`)
- **Human-in-the-loop design** — high-stakes agents (grants, records, finance)
  all require approval before executing external writes

---

## Model & Pricing Reference

Accurate as of February 2026. Always verify at
[docs.anthropic.com/en/about-claude/models/overview](https://docs.anthropic.com/en/about-claude/models/overview).

| Model | API String | Input | Output | Best For |
|---|---|---|---|---|
| Claude Haiku 4.5 | `claude-haiku-4-5-20251001` | $1/MTok | $5/MTok | High-volume, structured tasks |
| Claude Sonnet 4.5 | `claude-sonnet-4-5-20250929` | $3/MTok | $15/MTok | Balanced workhorse — most agents |
| Claude Opus 4.6 | `claude-opus-4-6` | $5/MTok | $25/MTok | Orchestrators, high-stakes outputs |

---

## Related Files in This Repo

- [`docs/setup-guide.md`](../../docs/setup-guide.md) — step-by-step build guide with learning tips
- [`docs/architecture-decisions.md`](../../docs/architecture-decisions.md) — why each technical decision was made
- [`shared/utils/claude_client.py`](../../shared/utils/claude_client.py) — reusable API client used by all agents
