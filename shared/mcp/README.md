# MCP Server Configuration

This folder contains configuration and setup guides for all MCP servers
used across the Purrfect Catpanion agent system.

💡 **LEARNING: MCP in one sentence**
MCP (Model Context Protocol) lets any Claude agent connect to external systems
through a standard protocol — so you write the integration once, not once per agent.

---

## Available MCP Servers

### 1. Google Sheets MCP
**Used by:** records-agent, vetting-agent, analytics-agent
**Setup:**
```bash
claude mcp add --transport http google-sheets https://mcp.google.com/sheets \
  --header "Authorization: Bearer YOUR_GOOGLE_TOKEN"
```

### 2. Google Drive MCP
**Used by:** finance-agent, grants-agent, newsletter-agent
```bash
claude mcp add --transport http google-drive https://mcp.google.com/drive \
  --header "Authorization: Bearer YOUR_GOOGLE_TOKEN"
```

### 3. Gmail MCP
**Used by:** finance-agent, newsletter-agent
```bash
claude mcp add --transport http gmail https://mcp.google.com/gmail \
  --header "Authorization: Bearer YOUR_GOOGLE_TOKEN"
```

### 4. GitHub MCP (for this repo)
```bash
claude mcp add --transport http github https://api.githubcopilot.com/mcp/ \
  --header "Authorization: Bearer YOUR_GITHUB_TOKEN"
```

### 5. Discord MCP (community server)
Discord doesn't have an official MCP server yet.
See: https://github.com/modelcontextprotocol/servers for community options.
You may need to build a lightweight custom MCP server using the Python SDK.

---

## 💡 LEARNING: MCP Transport Types

As of 2025, HTTP is the recommended transport for remote MCP servers.
(SSE transport is deprecated.)

```
HTTP Transport (recommended):
  Agent → HTTP request → MCP Server → External System

Stdio Transport (for local/subprocess servers):
  Agent → stdin/stdout → MCP Server process → Local filesystem
```

Use HTTP for production cloud services (Google, GitHub).
Use Stdio for local tools (filesystem access, local scripts).

---

## 💡 LEARNING: The Three MCP Primitives

When you build or use an MCP server, it exposes three types of capabilities:

**Tools** (model-controlled) — Claude decides when to call these
```json
{
  "name": "read_rescue_log",
  "description": "Read rows from the cat rescue Google Sheet",
  "inputSchema": {
    "type": "object",
    "properties": {
      "sheet_name": {"type": "string"},
      "filter": {"type": "string", "description": "Optional filter criteria"}
    }
  }
}
```

**Resources** (app-controlled) — Your code decides what to load into context
```
rescue-log://cats/active     → loads all active cats into context
protocols://intake           → loads intake protocol document
```

**Prompts** (user-controlled) — Reusable prompt templates
```
"generate-monthly-report" → structured prompt for analytics agent
"draft-grant-application" → prompt template for grants agent
```

---

## Security Notes

⚠️  Never commit MCP server tokens to this repo (they're in .gitignore)
⚠️  Use environment variables for all credentials:
    ```bash
    export GOOGLE_MCP_TOKEN=...
    export GITHUB_MCP_TOKEN=...
    ```
⚠️  Only connect to MCP servers you trust — untrusted servers can
    execute tools with your credentials
