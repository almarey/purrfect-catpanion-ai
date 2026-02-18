# Cat Rescue Multi-Agent System

A multi-agent system for managing cat rescue operations, built with Claude's API and MCP (Model Context Protocol) servers.

## Agents

- **alma-bot** — Central coordinator and chat interface for the rescue team
- **newsletter-agent** — Generates and manages rescue newsletters and updates
- **social-media-agent** — Handles social media content creation and scheduling
- **grants-agent** — Researches and assists with grant applications for funding
- **adoption-matcher** — Matches cats with potential adopters based on compatibility
- **records-agent** — Manages cat intake records, medical history, and foster tracking
- **finance-agent** — Tracks donations, expenses, and financial reporting

## Architecture

Each agent runs as an independent service communicating through MCP servers. Claude's API powers the reasoning and generation capabilities of each agent.

## Setup

```bash
pip install -r requirements.txt
```
