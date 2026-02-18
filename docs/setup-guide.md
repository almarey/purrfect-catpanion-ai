# 🛠️ Setup Guide & Developer Learning Journal

This guide walks you through setting up the Purrfect Catpanion AI system from scratch.
Each step includes **💡 Learning Tips** — things that will make you a sharper AI developer.

---

## Prerequisites Checklist

- [ ] Python 3.10+ installed (`python --version`)
- [ ] Node.js 18+ installed (`node --version`) — needed for Claude Code
- [ ] Git installed (`git --version`)
- [ ] GitHub account created
- [ ] Anthropic account at console.anthropic.com
- [ ] API key generated (Console → API Keys)

---

## Phase 1: Environment Setup

### Step 1 — Clone & enter the repo

```bash
git clone https://github.com/YOUR_USERNAME/purrfect-catpanion-ai.git
cd purrfect-catpanion-ai
```

### Step 2 — Create a virtual environment

```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows
```

> 💡 **TIP — Always use virtual environments.**
> A venv isolates your project's Python packages from your system Python.
> If you ever wonder why a package you installed isn't found, 9 times out of 10
> you forgot to activate the venv. Make `source venv/bin/activate` muscle memory.

### Step 3 — Install dependencies

```bash
pip install -r requirements.txt
```

### Step 4 — Set your API key

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

> 💡 **TIP — Never hardcode API keys in your code.**
> Use environment variables (like above) or a `.env` file loaded with `python-dotenv`.
> The `.gitignore` in this repo already excludes `.env` files so you can't accidentally
> commit your key. This is a professional habit that prevents very bad days.
>
> To make the key persist across terminal sessions, add it to your shell profile:
> ```bash
> echo 'export ANTHROPIC_API_KEY=sk-ant-...' >> ~/.zshrc   # or ~/.bashrc
> ```

---

## Phase 2: Install Claude Code

Claude Code is Anthropic's agentic coding tool. It runs in your terminal with access
to your actual files — it can read, write, and execute code as you pair with it.

### Step 5 — Install Claude Code

```bash
npm install -g @anthropic-ai/claude-code
```

### Step 6 — Authenticate

```bash
claude
```

On first run, it will open a browser to authenticate with your Anthropic account.

> 💡 **TIP — Understand what Claude Code actually is.**
> Claude Code is not a chat interface. It's an *agent* — it has tools to read files,
> write files, run terminal commands, and search the web. When you describe a task,
> it takes multi-step actions autonomously to complete it. This is exactly the same
> architecture you'll be building for the rescue. Using it = learning by doing.
>
> Notice how it asks for confirmation before running commands or making changes.
> That's the human-in-the-loop pattern — the same one you'll implement in your
> grants agent before submitting applications.

### Step 7 — Test Claude Code with this repo

Navigate into any agent folder and start Claude Code:

```bash
cd agents/alma-bot
claude
```

Try this prompt to see it in action:
> "Read the README in this folder and the shared/prompts directory, then help me
> start building the main.py for the Alma Discord bot."

---

## Phase 3: Build Agent by Agent

Build in this order — each one teaches a new concept that the next one builds on.

### 🟢 START: Alma Bot (Phase 1 — RAG basics)

```bash
cd agents/alma-bot
claude
```

What you'll learn:
- How to make your first Claude API call
- How RAG works: chunk → embed → store → retrieve → answer
- Prompt caching for large knowledge bases
- Discord bot basics

Key files to create:
- `main.py` — Discord bot entry point
- `rag.py` — Chunking, embedding, retrieval logic
- `bot.py` — Message handler that calls Claude
- `ingest.py` — Script to index Discord history

> 💡 **TIP — Understand tokens before you build.**
> Every API call has an input token count and an output token count. You're billed
> for both. Run this before building any agent:
> ```python
> import anthropic
> client = anthropic.Anthropic()
> # Count tokens without calling the model
> result = client.messages.count_tokens(
>     model="claude-haiku-4-5-20251001",
>     messages=[{"role": "user", "content": "Your test message"}]
> )
> print(result.input_tokens)
> ```
> Knowing your token costs *before* deploying prevents bill shock.

---

### 🟡 NEXT: Newsletter Agent (Phase 1 — multi-source synthesis)

```bash
cd agents/newsletter-agent
claude
```

What you'll learn:
- Connecting to Google APIs (Sheets + Gmail)
- Synthesizing information from multiple sources into one output
- Controlling tone and voice through system prompts
- Human approval gate before sending

> 💡 **TIP — System prompts are your most powerful tool.**
> The system prompt sets the agent's persona, constraints, and output format.
> A well-crafted system prompt can turn a generic model response into something
> that sounds exactly like your rescue's voice. Invest time here.
>
> Good system prompt structure:
> ```
> ROLE: You are Purrfect Catpanion's newsletter writer...
> VOICE: Warm, urgent, cat-obsessed...
> CONSTRAINTS: Never mention specific dollar amounts without verification...
> OUTPUT FORMAT: HTML email with subject line, 3 sections, donate CTA...
> ```

---

### 🟡 LEVEL UP: Social Media Agent (Phase 2 — multimodal)

```bash
cd agents/social-media-agent
claude
```

What you'll learn:
- Passing images to Claude (base64 encoding)
- Platform-specific prompt engineering (Instagram vs Facebook vs Twitter)
- Approval workflow pattern
- Discord MCP integration

> 💡 **TIP — Multimodal is simpler than you think.**
> Sending an image to Claude is just adding it to the `content` array:
> ```python
> messages=[{
>     "role": "user",
>     "content": [
>         {"type": "image", "source": {"type": "base64",
>          "media_type": "image/jpeg", "data": base64_image}},
>         {"type": "text", "text": "Write an Instagram caption for this cat photo."}
>     ]
> }]
> ```
> Claude genuinely sees the image — it can describe the cat's color, expression,
> and personality from the photo.

---

### 🟠 LEVEL UP: Grants Agent (Phase 2 — multi-step agent + web search)

```bash
cd agents/grants-agent
claude
```

What you'll learn:
- Multi-step agentic workflows (plan → search → score → draft → review)
- Tool use / function calling
- Long-context document generation
- How to build a safe approval gate for high-stakes outputs

> 💡 **TIP — The agentic loop pattern.**
> Most agents follow this loop:
> ```
> while not done:
>     response = call_claude(messages, tools)
>     if response.stop_reason == "tool_use":
>         tool_result = execute_tool(response.tool_calls)
>         messages.append(tool_result)
>     elif response.stop_reason == "end_turn":
>         done = True
> ```
> This loop is the core of almost every agent you'll ever build. Internalize it.

---

### 🔴 ADVANCED: Records Agent (Phase 3 — MCP + extended thinking)

```bash
cd agents/records-agent
claude
```

What you'll learn:
- Setting up and connecting to MCP servers
- Extended thinking for complex, ambiguous commands
- Natural language → structured data writes
- Safety patterns for destructive operations (confirm before deleting records)

> 💡 **TIP — Extended thinking changes how you prompt.**
> When extended thinking is enabled, Claude thinks through the problem before
> responding. You don't need to say "think step by step" — it does this internally.
> Instead, focus your prompt on the *goal* and *constraints*, not the reasoning process.
>
> Enable it like this:
> ```python
> response = client.messages.create(
>     model="claude-opus-4-6",
>     max_tokens=16000,
>     thinking={"type": "enabled", "budget_tokens": 5000},
>     messages=[{"role": "user", "content": your_message}]
> )
> # response.content[0] is the thinking block (for debugging)
> # response.content[1] is the actual response
> ```

---

## Phase 4: MCP Server Setup

### Setting up Google Sheets MCP (used by records-agent, analytics)

```bash
# Install the official Google Workspace MCP server
claude mcp add --transport http google-sheets https://mcp.google.com/sheets

# Or configure locally in your MCP config
```

See `shared/mcp/README.md` for all MCP server configs.

> 💡 **TIP — Think of MCP servers as USB-C adapters.**
> Just as USB-C lets you plug any device into any port with one cable standard,
> MCP lets any Claude agent connect to any data source with one protocol.
> Before MCP, you'd write a custom Google Sheets integration AND a custom Discord
> integration AND a custom Gmail integration. With MCP, you learn the protocol once.
>
> The three MCP primitives to remember for interviews:
> - **Tools** — actions the model can take (model-controlled)
> - **Resources** — data loaded into context (app-controlled)
> - **Prompts** — reusable prompt templates (user-controlled)

---

## Phase 5: Deployment

When agents are working locally, deploy them so they run continuously:

### Simple option: Railway or Render (free tier)
Both let you deploy a Python app from a GitHub repo in minutes.

### Production option: AWS Lambda or Google Cloud Run
Event-driven — agents only run (and cost money) when triggered.

> 💡 **TIP — Log everything when you're learning.**
> Add logging to every API call: the model used, input tokens, output tokens,
> latency, and the response. You'll quickly develop intuition for what's expensive,
> what's slow, and where the model is making mistakes.
>
> ```python
> import logging
> logging.basicConfig(level=logging.INFO)
> logger = logging.getLogger(__name__)
>
> # Before every API call:
> logger.info(f"Calling {model} | est. {estimated_tokens} tokens")
> ```

---

## 🎓 Ongoing Learning: Become a Better AI Developer

### Habits to build from day one:

1. **Always count tokens before deploying** — know your costs before they surprise you
2. **Test with the cheapest model first** — start with Haiku, upgrade only if needed
3. **Version your prompts** — treat prompts like code. Put them in files, commit them, track changes
4. **Build evals before you build agents** — how will you know if the agent got better or worse?
5. **Read Anthropic's engineering blog** — anthropic.com/engineering — they publish how they think
6. **Use Claude Code for everything** — it teaches you patterns by showing you them

### Mental models that separate good AI engineers:

- **Think in distributions, not examples** — your prompt needs to work on the 100 edge cases, not just the demo
- **Failure modes > happy paths** — what does the agent do when the Google Sheet is unavailable? When the model hallucinates a cat name?
- **Latency is UX** — Haiku at 200ms feels magical. Opus at 4 seconds feels broken, even if the answer is better
- **The right model at the right task** — this is the craft. Knowing *when* to spend on Opus is what separates senior AI engineers

---

## 🔗 Reference

| Resource | URL |
|---|---|
| Anthropic API Docs | https://docs.anthropic.com |
| Model Overview + API Strings | https://docs.anthropic.com/en/about-claude/models/overview |
| MCP Documentation | https://modelcontextprotocol.io |
| Prompt Engineering Guide | https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview |
| Anthropic Courses | https://anthropic.skilljar.com |
| Claude Code Docs | https://docs.anthropic.com/en/docs/claude-code/overview |
| Anthropic Engineering Blog | https://www.anthropic.com/engineering |
