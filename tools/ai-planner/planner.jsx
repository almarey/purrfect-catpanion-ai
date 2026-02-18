import { useState, useEffect } from "react";

// ─── DATA ───────────────────────────────────────────────────────────────────

const MODELS = [
  {
    id: "haiku",
    name: "Claude Haiku 4.5",
    apiStr: "claude-haiku-4-5-20251001",
    tier: "Speed",
    emoji: "⚡",
    color: "#3aa8c8",
    bg: "#f0fafd",
    inputCost: "$1",
    outputCost: "$5",
    perMTok: true,
    contextWindow: "200K",
    strengths: ["High-volume tasks", "Real-time responses", "Simple classification", "Quick Q&A", "Sub-agent worker tasks"],
    weaknesses: ["Complex multi-step reasoning", "Long-horizon planning", "Novel problem solving"],
    extendedThinking: true,
    computerUse: true,
    bestFor: "Routine tasks you need to run constantly at scale — Discord bots, classification, simple lookups"
  },
  {
    id: "sonnet",
    name: "Claude Sonnet 4.5",
    apiStr: "claude-sonnet-4-5-20250929",
    tier: "Balanced",
    emoji: "🎯",
    color: "#e8a838",
    bg: "#fef9ee",
    inputCost: "$3",
    outputCost: "$15",
    perMTok: true,
    contextWindow: "200K / 1M (beta)",
    strengths: ["Coding tasks", "Balanced reasoning + speed", "Multi-step workflows", "Content generation", "API integration"],
    weaknesses: ["Most demanding long-horizon agentic tasks (use Opus)", "Cost for ultra-high volume (use Haiku)"],
    extendedThinking: true,
    computerUse: true,
    bestFor: "Your go-to model for most projects — great intelligence at a reasonable cost"
  },
  {
    id: "opus",
    name: "Claude Opus 4.5 / 4.6",
    apiStr: "claude-opus-4-6",
    tier: "Flagship",
    emoji: "🏆",
    color: "#e85c8a",
    bg: "#fff0f5",
    inputCost: "$5",
    outputCost: "$25",
    perMTok: true,
    contextWindow: "200K / 1M (beta)",
    strengths: ["Complex multi-agent orchestration", "Long-horizon autonomous tasks", "Deep reasoning", "Novel problem-solving", "Grant writing", "Architecture decisions"],
    weaknesses: ["Higher cost — use surgically", "Slower than Haiku/Sonnet for simple tasks"],
    extendedThinking: true,
    computerUse: true,
    bestFor: "The orchestrator brain in your agent teams. Use for planning, complex decisions, and tasks where quality matters most"
  }
];

const MCP_SERVERS = [
  { id: "gsheets", name: "Google Sheets MCP", icon: "📊", projects: ["records", "vetting", "analytics"], officialServer: true, desc: "Read/write rescue records, adoption log, vet schedule in natural language" },
  { id: "gdrive", name: "Google Drive MCP", icon: "📁", projects: ["finance", "grants", "newsletter"], officialServer: true, desc: "Archive invoices, store grant applications, manage mission docs" },
  { id: "gmail", name: "Gmail MCP", icon: "📧", projects: ["finance", "grants", "newsletter"], officialServer: true, desc: "Pull vet invoices, send newsletters, draft grant responses" },
  { id: "discord", name: "Discord MCP", icon: "💬", projects: ["alma", "records", "analytics", "social"], officialServer: false, desc: "Alma bot Q&A, post monthly reports, read protocol messages, receive social posts" },
  { id: "petfinder", name: "Petfinder API (custom MCP)", icon: "🐱", projects: ["adoptions"], officialServer: false, desc: "Query live cat profiles for adoption matching" },
  { id: "github", name: "GitHub MCP", icon: "🐙", projects: [], officialServer: true, desc: "Version control your agent code, track issues, automate deployments" },
  { id: "slack", name: "Slack MCP", icon: "💼", projects: ["grants", "newsletter"], officialServer: true, desc: "Team notifications, approval workflows for grants/newsletters" },
];

const PROJECTS = [
  {
    id: "alma",
    category: "⚙️ Operations",
    name: "Alma Q&A Bot",
    icon: "🤖",
    phase: 1,
    impact: 5,
    effort: 3,
    recommendedModel: "haiku",
    orchestratorModel: null,
    mcpServers: ["discord", "gdrive"],
    claudeExpansion: "RAG-powered chatbot that indexes all historical Alma messages + protocol docs. Volunteers ask questions in Discord and get cited, accurate answers instantly. Uses Haiku for fast Q&A responses — cheap enough to leave running 24/7.",
    resumeSkills: ["RAG architecture", "Vector databases", "MCP Discord integration", "Knowledge base design"],
    mcpNote: "Discord MCP lets the bot read channel history to build its knowledge base AND post answers back. You write one MCP integration, not two custom connectors.",
    interviewTalk: "I built a RAG-based protocol Q&A system using Claude Haiku 4.5 for its cost efficiency at scale, with a Discord MCP server handling both ingestion and response delivery — one protocol integration replacing two custom connectors.",
    modelRationale: "Haiku 4.5 is ideal: this is a high-volume, repetitive Q&A task. At $1/$5 per MTok vs Sonnet's $3/$15, it's 3x cheaper for identical Q&A quality. Haiku's fast latency also means volunteers get instant answers."
  },
  {
    id: "newsletter",
    category: "💰 Donations",
    name: "Monthly Newsletter Agent",
    icon: "📰",
    phase: 1,
    impact: 4,
    effort: 2,
    recommendedModel: "sonnet",
    orchestratorModel: null,
    mcpServers: ["gdrive", "gmail", "discord"],
    claudeExpansion: "Pulls adoption stories from Discord, cat stats from Google Sheets, formats an HTML email with Sonnet's writing quality, and sends via Gmail MCP. Drafts on the 1st, pings you for approval, then sends. Sonnet's writing quality makes donors feel the mission.",
    resumeSkills: ["Agent scheduling", "Multi-MCP orchestration", "Human-in-the-loop patterns", "Prompt engineering for voice"],
    mcpNote: "Three MCP servers working in concert: Discord MCP reads source stories, Google Drive MCP retrieves mission docs for brand voice, Gmail MCP sends the final email. This is the MCP value prop — one protocol, three integrations.",
    interviewTalk: "I orchestrated a newsletter pipeline connecting three MCP servers — Discord for story sourcing, Google Drive for brand assets, Gmail for delivery — demonstrating MCP's 'write once, connect many' advantage over custom integrations.",
    modelRationale: "Sonnet 4.5 for writing quality. Newsletters go to donors — this is high-stakes content where voice and narrative matter. The extra cost vs Haiku ($15 vs $5 per MTok output) is worth it for one monthly task."
  },
  {
    id: "vetting",
    category: "⚙️ Operations",
    name: "Vetting Protocols Agent",
    icon: "🏥",
    phase: 2,
    impact: 4,
    effort: 3,
    recommendedModel: "haiku",
    orchestratorModel: null,
    mcpServers: ["gsheets", "discord", "gmail"],
    claudeExpansion: "Proactive + reactive agent. Reads rescue sheet via Google Sheets MCP, sends weekly 'due this week' digest to Discord, and answers ad-hoc 'Is Mochi spayed?' questions. Haiku is perfect — these are structured data lookups, not complex reasoning.",
    resumeSkills: ["Proactive agent design", "Scheduled triggers", "Google Sheets MCP", "Structured data queries"],
    mcpNote: "Google Sheets MCP replaces writing a custom Sheets API integration. You define the MCP connection once, and Claude can query any cell, row, or column in natural language — no Sheets API code to maintain.",
    interviewTalk: "I designed a proactive vetting agent using Google Sheets MCP for live data access, combining scheduled digests with reactive Q&A — showing I understand when to use Haiku (structured lookups) vs Sonnet (complex reasoning).",
    modelRationale: "Haiku 4.5 is perfect: reading a spreadsheet and answering 'who's due for vaccines?' is a structured lookup, not creative reasoning. No need to pay Sonnet rates for this. Saves ~67% vs Sonnet."
  },
  {
    id: "social",
    category: "📣 Visibility",
    name: "Social Media Agent",
    icon: "📱",
    phase: 2,
    impact: 4,
    effort: 3,
    recommendedModel: "sonnet",
    orchestratorModel: null,
    mcpServers: ["discord", "gdrive"],
    claudeExpansion: "Reads Discord posts with images, generates platform-optimized captions using Sonnet's multimodal capabilities (it sees the cat photos!), routes to approval channel, then posts. Sonnet is needed here for multimodal understanding + quality writing.",
    resumeSkills: ["Multimodal AI", "Vision capabilities", "Multi-platform content strategy", "Approval workflow patterns"],
    mcpNote: "Discord MCP monitors the posting channel for new content (text + images). Claude reads the image natively, understands the cat's personality, and writes captions that feel authentic — not robotic. The image understanding is a Sonnet/Opus capability.",
    interviewTalk: "I built a multimodal social agent where Claude Sonnet reads cat photos via Discord MCP, generates platform-specific captions with genuine emotional resonance, then routes through an approval pattern before posting.",
    modelRationale: "Sonnet 4.5 for multimodal quality. Social captions need emotional punch and brand voice — Haiku can understand images but Sonnet's writing quality is meaningfully better for content that represents your rescue publicly."
  },
  {
    id: "analytics",
    category: "📣 Visibility",
    name: "Monthly Impact Analytics",
    icon: "📊",
    phase: 2,
    impact: 4,
    effort: 3,
    recommendedModel: "sonnet",
    orchestratorModel: null,
    mcpServers: ["gsheets", "discord"],
    claudeExpansion: "Reads rescue log via Sheets MCP, computes KPIs, uses code execution to generate an infographic, writes the copy, and posts to Discord. The code execution + data analysis combination is a Sonnet sweet spot.",
    resumeSkills: ["Data pipeline automation", "Code execution tools", "Report generation", "Multi-channel distribution"],
    mcpNote: "Google Sheets MCP gives Claude direct read access to your rescue log — no CSV exports, no manual data pulls. Claude queries the exact rows it needs for the month's stats and processes them in one step.",
    interviewTalk: "I automated impact reporting using Google Sheets MCP for live data, Claude Sonnet for analysis and visualization code, and Discord MCP for distribution — a complete data-to-distribution pipeline with zero manual steps.",
    modelRationale: "Sonnet 4.5 balances data analysis quality and cost. This task involves reading data, doing math, writing code, and writing copy — multiple capabilities where Sonnet outperforms Haiku without Opus's premium."
  },
  {
    id: "grants",
    category: "💰 Donations",
    name: "Grants Discovery Agent",
    icon: "🎯",
    phase: 2,
    impact: 5,
    effort: 4,
    recommendedModel: "opus",
    orchestratorModel: "opus",
    mcpServers: ["gdrive", "gmail"],
    claudeExpansion: "Multi-step agent: web search for opportunities → score against mission → draft application using Drive MCP for mission docs → route via Gmail MCP for approval. This is a genuine multi-agent workflow needing Opus for quality applications.",
    resumeSkills: ["Multi-agent orchestration", "Web search tool use", "Long-context document processing", "Human approval gates"],
    mcpNote: "Google Drive MCP gives Claude access to all your mission docs, past applications, and impact stats at inference time — it builds the application grounded in your real data, not hallucinated facts.",
    interviewTalk: "I built a grant discovery and application agent using Claude Opus 4.6 as the orchestrator — it chains web search for opportunities, Drive MCP for mission context, and Gmail MCP for approval routing, with human-in-the-loop before any submission.",
    modelRationale: "Opus 4.5/4.6 is justified here. Grant applications are high-stakes documents that could generate thousands in funding. The quality difference between Opus and Sonnet is meaningful for persuasive, well-researched writing. Use Opus surgically where ROI is clear."
  },
  {
    id: "adoptions",
    category: "📣 Visibility",
    name: "Adoption Match Agent",
    icon: "💞",
    phase: 3,
    impact: 5,
    effort: 4,
    recommendedModel: "sonnet",
    orchestratorModel: null,
    mcpServers: ["gsheets", "gdrive"],
    claudeExpansion: "Conversational intake: asks about lifestyle, experience, preferences. Queries rescue sheet via Sheets MCP, scores compatibility, returns ranked shortlist with reasoning. Escalates complex cases to volunteer. Sonnet handles conversation + semantic reasoning well at reasonable cost.",
    resumeSkills: ["Conversational agent design", "Semantic matching", "Escalation patterns", "Petfinder API integration"],
    mcpNote: "Google Sheets MCP lets the matching agent read live cat profiles directly from your rescue log. When you update a cat's status or add a new intake, the agent automatically has current data — no sync lag.",
    interviewTalk: "I designed an adoption matching agent using conversational intake with Claude Sonnet, Google Sheets MCP for live cat profiles, and semantic compatibility scoring — combining dialogue management with structured data retrieval.",
    modelRationale: "Sonnet 4.5 is the sweet spot: this needs conversational quality and reasoning for compatibility scoring, but not Opus-level depth. It runs for every prospective adopter, so cost efficiency matters."
  },
  {
    id: "finance",
    category: "⚙️ Operations",
    name: "Financial Reconciliation Agent",
    icon: "🧾",
    phase: 3,
    impact: 4,
    effort: 4,
    recommendedModel: "sonnet",
    orchestratorModel: "opus",
    mcpServers: ["gmail", "gdrive"],
    claudeExpansion: "Multi-step: parse card statement PDFs → pull invoices via Gmail MCP → fuzzy match transactions → draft QuickBooks entries → archive to Drive MCP → flag exceptions for review. Use Sonnet as worker, Opus as QA reviewer for accuracy.",
    resumeSkills: ["Document parsing", "Financial automation", "Fuzzy matching", "Multi-tool agent chains"],
    mcpNote: "Gmail MCP retrieves vendor invoices directly from your inbox as structured data. Drive MCP archives processed invoices with standardized naming. Two MCP connections replace what would be two separate API integrations.",
    interviewTalk: "I architected a financial reconciliation pipeline using a Sonnet worker agent for transaction matching and an Opus reviewer for exception detection — demonstrating how to assign model tiers strategically in a multi-agent system.",
    modelRationale: "Two-model strategy: Sonnet for the bulk of matching work (cost-efficient), Opus as a reviewer that checks only flagged exceptions. This is the 'cascade' pattern — route hard tasks to Opus, everything else to Sonnet."
  },
  {
    id: "records",
    category: "⚙️ Operations",
    name: "Conversational Rescue Records",
    icon: "📋",
    phase: 3,
    impact: 5,
    effort: 5,
    recommendedModel: "opus",
    orchestratorModel: "opus",
    mcpServers: ["gsheets", "discord", "gdrive"],
    claudeExpansion: "The crown jewel — natural language over your entire database. 'Update Mochi to adopted', 'Who needs vaccines this week?', 'Add new intake tabby from Bergenline Ave'. Opus handles ambiguous commands, writes back to Sheets MCP, posts summaries to Discord MCP. Extended thinking for complex queries.",
    resumeSkills: ["NL-to-action agents", "Full-stack agent architecture", "Extended thinking", "Multi-MCP orchestration"],
    mcpNote: "Three MCP servers in one agent: Sheets MCP for read/write operations on the rescue log, Discord MCP for posting update summaries, Drive MCP for archiving records. This is the most sophisticated MCP integration in your portfolio.",
    interviewTalk: "I built a natural language database interface using Claude Opus 4.6 with extended thinking, coordinating three simultaneous MCP connections — Sheets, Discord, and Drive — to give coordinators a conversational layer over all rescue operations.",
    modelRationale: "Opus 4.6 with extended thinking. This is the interface to your entire operational database — ambiguous commands, complex queries, and writes that must be accurate. The cost premium is justified: one mistake writing the wrong cat's medical status has real consequences."
  }
];

const ANTHROPIC_QA = [
  {
    q: "Why did Anthropic build MCP instead of just using function calling?",
    a: "Function calling is stateless and vendor-specific — every integration needs custom code, and context isn't maintained across calls. MCP is a persistent, protocol-based standard (built on JSON-RPC 2.0) where state persists across interactions and tool definitions are decoupled from model prompts. This solves the N×M integration problem: instead of building M custom connectors for each of your N data sources, you implement MCP once and unlock the entire ecosystem. Anthropic donated MCP to the Linux Foundation in Dec 2025, signaling it's becoming the industry standard — OpenAI, Google DeepMind, and Microsoft have all adopted it.",
    tag: "MCP"
  },
  {
    q: "How do you choose between Haiku, Sonnet, and Opus?",
    a: "Think of it as a cascade: Haiku ($1/$5 per MTok) for high-volume, structured, repetitive tasks where latency matters. Sonnet ($3/$15) for your workhorse — complex reasoning, multi-step workflows, code generation, content where quality matters. Opus ($5/$25) surgically, for tasks where quality directly drives outcomes — grant applications, long-horizon autonomous agents, architectural decisions. The 'cascade pattern' is key: use an Opus orchestrator to plan and review, Sonnet/Haiku sub-agents to execute. Opus 4.5 also uses fewer tokens than its predecessors to solve the same problems — so the cost gap is smaller than the pricing suggests.",
    tag: "Models"
  },
  {
    q: "What is extended thinking and when should you use it?",
    a: "Extended thinking lets Claude generate explicit internal reasoning (a 'thinking' block) before producing its final response. You enable it via API with a thinking token budget (minimum 1,024 tokens, billed as output tokens). It dramatically improves quality on complex reasoning, multi-step coding, autonomous agent planning, and tasks where the quality of reasoning directly determines outcomes. Available on all 4.5 series models including Haiku. Use it when you'd otherwise need many prompt-chaining steps, or when a task requires sustained, structured reasoning to get right.",
    tag: "Models"
  },
  {
    q: "What is Anthropic's Constitutional AI approach and how does it affect Claude?",
    a: "Constitutional AI (CAI) is Anthropic's technique for aligning models using a set of principles (a 'constitution') rather than purely human feedback labels. The model critiques and revises its own outputs against this constitution during training. This produces a model that's more consistently helpful and harmless — Claude is trained to be honest even when that's not what the user wants to hear, to avoid sycophancy, and to reason transparently. For developers, this means Claude is more predictable in edge cases and more resistant to jailbreaking than models trained purely on RLHF.",
    tag: "Anthropic"
  },
  {
    q: "Why is Anthropic focused on AI safety when competitors aren't?",
    a: "Anthropic was founded by former OpenAI researchers (including Dario and Daniela Amodei) who believed that as models scale, alignment becomes more critical and harder — not easier. Their core thesis is that powerful AI systems need interpretability (understanding what's happening inside the model) and controllability before they're deployed at scale. Anthropic publishes safety research, maintains a Responsible Scaling Policy (model capabilities trigger specific safety evaluations before release), and has been transparent about AI risk in ways competitors haven't been. The business model is 'safety via commercial success' — revenue funds the safety research.",
    tag: "Anthropic"
  },
  {
    q: "Explain prompt caching and when to use it for agent systems.",
    a: "Prompt caching lets you cache a portion of your prompt (like a long system prompt, documents, or RAG context) so subsequent requests using the same prefix are charged at 0.1× input token rates for cache reads (with a 1.25× write cost on first cache). For agent systems, this is transformative: if your Alma bot has a 50K-token protocol knowledge base in context, without caching every query pays full input price on all 50K tokens. With caching, only the first request pays full price; subsequent reads cost 90% less. Cache duration is 5 minutes (default) or 1 hour. Build this into your system prompts from day one.",
    tag: "API"
  },
  {
    q: "How do multi-agent systems work with Claude, and what's the orchestrator/sub-agent pattern?",
    a: "Claude Opus 4.6 excels as an orchestrator — it receives a high-level goal, breaks it into sub-tasks, delegates to specialized sub-agents (which can be cheaper Haiku/Sonnet models), synthesizes results, and decides next steps. Sub-agents are Claude instances given a specific tool set and narrower scope. The key design principle: the orchestrator should do planning and judgment, sub-agents should do execution. Communication between agents happens via structured outputs (JSON) passed through your orchestration code — Claude itself doesn't 'call' other Claudes directly; you manage the multi-agent loop.",
    tag: "Agents"
  },
  {
    q: "What's the difference between tool use and MCP in practice?",
    a: "Tool use (function calling) is when you define functions in your API request that Claude can call — it generates a structured JSON call and you execute it in your code. MCP is a protocol layer on top of this: instead of defining tools inline per-request, MCP servers expose tools, resources, and prompts through a standardized protocol that any MCP client can connect to. The practical difference: tool use is great for one-off integrations, MCP is better for persistent, reusable connections to external systems (like Google Sheets or Discord) that multiple agents in your system all need to access.",
    tag: "MCP"
  }
];

// ─── COMPONENTS ────────────────────────────────────────────────────────────

function Badge({ color, bg, children, mono }) {
  return (
    <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 6, background: bg, color, fontFamily: mono ? "monospace" : "inherit", fontWeight: 600, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function ModelTag({ modelId }) {
  const m = MODELS.find(m => m.id === modelId);
  if (!m) return null;
  return <Badge color={m.color} bg={m.bg} mono>{m.emoji} {m.name.replace("Claude ", "")}</Badge>;
}

function ProjectCard({ project, isExpanded, onToggle, isCompleted, onComplete }) {
  const phase = project.phase;
  const phaseColor = phase === 1 ? "#22c55e" : phase === 2 ? "#f59e0b" : "#8b5cf6";
  const model = MODELS.find(m => m.id === project.recommendedModel);
  const projectMCPs = MCP_SERVERS.filter(s => project.mcpServers.includes(s.id));

  return (
    <div style={{ background: isCompleted ? "#f0fdf4" : "#fff", border: `1px solid ${isCompleted ? "#86efac" : "#e8ddd0"}`, borderRadius: 12, overflow: "hidden", transition: "box-shadow 0.2s", boxShadow: isExpanded ? "0 4px 20px rgba(0,0,0,0.08)" : "none" }}>
      <div style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 14 }} onClick={onToggle}>
        <span style={{ fontSize: 26, marginTop: 2 }}>{project.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>{project.name}</span>
            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: phase === 1 ? "#f0fdf4" : phase === 2 ? "#fffbeb" : "#faf5ff", color: phaseColor, fontWeight: 700 }}>Phase {phase}</span>
            {model && <Badge color={model.color} bg={model.bg} mono>{model.emoji} {model.name.replace("Claude ", "")}</Badge>}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#666", lineHeight: 1.4 }}>{project.claudeExpansion.slice(0, 110)}...</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
          <button onClick={e => { e.stopPropagation(); onComplete(); }} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontFamily: "inherit", background: isCompleted ? "#22c55e" : "#f0ebe3", color: isCompleted ? "#fff" : "#666", transition: "all 0.2s" }}>{isCompleted ? "✓ Done" : "Mark Done"}</button>
          <span style={{ color: "#bbb", fontSize: 16 }}>{isExpanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {isExpanded && (
        <div style={{ padding: "0 20px 20px", borderTop: "1px solid #f0ebe3" }}>
          <div style={{ paddingTop: 16, display: "grid", gap: 16 }}>
            <div style={{ background: "#f5f0ea", borderRadius: 8, padding: "12px 14px" }}>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "#333" }}>{project.claudeExpansion}</p>
            </div>

            {/* Model Rationale */}
            <div style={{ background: model?.bg, borderRadius: 8, padding: "12px 14px", borderLeft: `3px solid ${model?.color}` }}>
              <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: model?.color, fontWeight: 700, marginBottom: 6 }}>Why {model?.name}?</div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#333" }}>{project.modelRationale}</p>
              {project.orchestratorModel && project.orchestratorModel !== project.recommendedModel && (
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#666" }}>
                  💡 <strong>Multi-model pattern:</strong> {MODELS.find(m => m.id === project.orchestratorModel)?.name} as orchestrator, {model?.name} as worker agent
                </p>
              )}
            </div>

            {/* MCP Servers */}
            <div>
              <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#888", fontWeight: 700, marginBottom: 10 }}>MCP Servers Used</div>
              <div style={{ display: "grid", gap: 8 }}>
                {projectMCPs.map(mcp => (
                  <div key={mcp.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, background: "#f8f5f0", borderRadius: 8, padding: "10px 12px" }}>
                    <span style={{ fontSize: 18 }}>{mcp.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{mcp.name} {!mcp.officialServer && <Badge color="#888" bg="#f0ebe3">custom</Badge>}</div>
                      <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{mcp.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10, background: "#fffbeb", borderRadius: 8, padding: "10px 12px", borderLeft: "3px solid #f59e0b" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#92400e", marginBottom: 4 }}>MCP Advantage for this project:</div>
                <p style={{ margin: 0, fontSize: 13, color: "#78350f", lineHeight: 1.5 }}>{project.mcpNote}</p>
              </div>
            </div>

            {/* Skills + Interview */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#e8a838", fontWeight: 700, marginBottom: 8 }}>Resume Skills</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {project.resumeSkills.map(s => <Badge key={s} color="#92400e" bg="#fef9ee" mono>{s}</Badge>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#e85c8a", fontWeight: 700, marginBottom: 8 }}>Interview Sound Bite</div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "#333", fontStyle: "italic", borderLeft: "3px solid #e85c8a", paddingLeft: 10 }}>"{project.interviewTalk}"</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("roadmap");
  const [expandedProject, setExpandedProject] = useState(null);
  const [completed, setCompleted] = useState(new Set());
  const [expandedQA, setExpandedQA] = useState(null);
  const [qaFilter, setQAFilter] = useState("All");
  const [storageReady, setStorageReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // "saving" | "saved" | "error"

  // ── Load saved progress from window.storage on mount ──────────────────────
  useEffect(() => {
    async function loadProgress() {
      try {
        const result = await window.storage.get("purrfect-completed");
        if (result && result.value) {
          setCompleted(new Set(JSON.parse(result.value)));
        }
      } catch {
        // No saved data yet — start fresh, that's fine
      } finally {
        setStorageReady(true);
      }
    }
    loadProgress();
  }, []);

  // ── Toggle complete and persist to window.storage ────────────────────────
  const toggleComplete = async (id) => {
    const next = new Set(completed);
    next.has(id) ? next.delete(id) : next.add(id);
    setCompleted(next);
    setSaveStatus("saving");
    try {
      await window.storage.set("purrfect-completed", JSON.stringify([...next]));
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(null), 2000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };
  const allSkills = [...new Set(PROJECTS.flatMap(p => p.resumeSkills))];
  const unlockedSkills = new Set(PROJECTS.filter(p => completed.has(p.id)).flatMap(p => p.resumeSkills));
  const qaTags = ["All", ...new Set(ANTHROPIC_QA.map(q => q.tag))];

  // Don't render until storage has been checked — prevents flash of empty state
  if (!storageReady) {
    return (
      <div style={{ fontFamily: "monospace", background: "#0d0500", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)", fontSize: 14 }}>
        🐱 loading your progress...
      </div>
    );
  }

  const TABS = [
    { id: "roadmap", label: "🗺️ Roadmap" },
    { id: "models", label: "🤖 Model Guide" },
    { id: "mcp", label: "🔌 MCP Guide" },
    { id: "resume", label: "📄 Resume" },
    { id: "interview", label: "🎤 Anthropic Interview" }
  ];

  return (
    <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", background: "#fdf8f4", minHeight: "100vh", color: "#2d1f0e" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0d0500 0%, #2a1000 40%, #0d1a2a 100%)", padding: "36px 32px 28px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 15% 60%, rgba(232,168,56,0.12) 0%, transparent 45%), radial-gradient(circle at 85% 30%, rgba(58,168,200,0.1) 0%, transparent 40%), radial-gradient(circle at 50% 90%, rgba(232,92,138,0.08) 0%, transparent 40%)" }} />
        <div style={{ maxWidth: 960, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
            <span style={{ fontSize: 40 }}>🐱</span>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#fff", letterSpacing: -0.5 }}>Purrfect Catpanion · AI Transformation Roadmap</h1>
              <p style={{ margin: "4px 0 0", color: "#e8a838", fontSize: 13, letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace" }}>Union City, NJ · Claude Opus 4.6 · MCP · Anthropic Interview Prep</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16, alignItems: "center" }}>
            {[
              { n: PROJECTS.length, label: "Projects", color: "#e8a838" },
              { n: MCP_SERVERS.length, label: "MCP Servers", color: "#3aa8c8" },
              { n: allSkills.length, label: "Resume Skills", color: "#e85c8a" },
              { n: completed.size, label: "Completed", color: "#22c55e" },
              { n: unlockedSkills.size, label: "Skills Unlocked", color: "#a78bfa" }
            ].map(s => (
              <div key={s.label} style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
                <div style={{ color: s.color, fontWeight: 700, fontSize: 20, fontFamily: "monospace" }}>{s.n}</div>
                <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</div>
              </div>
            ))}
            {/* Save status indicator */}
            {!storageReady && (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "monospace", alignSelf: "center" }}>
                ⏳ loading saved progress...
              </div>
            )}
            {saveStatus === "saving" && (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "monospace", alignSelf: "center" }}>
                💾 saving...
              </div>
            )}
            {saveStatus === "saved" && (
              <div style={{ fontSize: 12, color: "#22c55e", fontFamily: "monospace", alignSelf: "center" }}>
                ✓ progress saved
              </div>
            )}
            {saveStatus === "error" && (
              <div style={{ fontSize: 12, color: "#f87171", fontFamily: "monospace", alignSelf: "center" }}>
                ⚠ save failed — changes not persisted
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "#fff", borderBottom: "2px solid #e8ddd0", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", overflowX: "auto" }}>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ padding: "14px 18px", border: "none", background: "none", cursor: "pointer", fontSize: 13, fontFamily: "inherit", fontWeight: activeTab === tab.id ? 700 : 400, color: activeTab === tab.id ? "#e85c8a" : "#666", borderBottom: activeTab === tab.id ? "3px solid #e85c8a" : "3px solid transparent", whiteSpace: "nowrap", transition: "all 0.2s" }}>{tab.label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 20px" }}>

        {/* ── ROADMAP ── */}
        {activeTab === "roadmap" && (
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 4 }}>Your Learning Roadmap</h2>
            <p style={{ color: "#666", marginBottom: 28, fontSize: 15 }}>Each project now shows the right Claude model and MCP servers. Click to expand full details.</p>
            {[1, 2, 3].map(phase => {
              const phaseProjects = PROJECTS.filter(p => p.phase === phase);
              const phaseLabels = { 1: { label: "Start Here — Build Core Skills", color: "#22c55e", bg: "#f0fdf4" }, 2: { label: "Level Up — Multi-Tool Agents", color: "#f59e0b", bg: "#fffbeb" }, 3: { label: "Advanced — Full Orchestration", color: "#8b5cf6", bg: "#faf5ff" } };
              const ph = phaseLabels[phase];
              return (
                <div key={phase} style={{ marginBottom: 36 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, background: ph.bg, borderRadius: 10, padding: "12px 16px", border: `1px solid ${ph.color}33` }}>
                    <div style={{ width: 30, height: 30, borderRadius: "50%", background: ph.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{phase}</div>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: 17, color: ph.color }}>Phase {phase}: {ph.label}</span>
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 12 }}>
                    {phaseProjects.map(p => <ProjectCard key={p.id} project={p} isExpanded={expandedProject === p.id} onToggle={() => setExpandedProject(expandedProject === p.id ? null : p.id)} isCompleted={completed.has(p.id)} onComplete={() => toggleComplete(p.id)} />)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── MODEL GUIDE ── */}
        {activeTab === "models" && (
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 4 }}>Claude Model Selection Guide</h2>
            <p style={{ color: "#666", marginBottom: 8, fontSize: 15 }}>Current as of Feb 2026. Knowing this cold is essential for an Anthropic interview.</p>
            <div style={{ background: "#fef9ee", border: "1px solid #fcd34d", borderRadius: 10, padding: "12px 16px", marginBottom: 28, fontSize: 14, color: "#92400e" }}>
              <strong>Key insight for interviews:</strong> Anthropic expects you to think about model selection as a <em>cost/capability tradeoff</em>, not just "always use the best model." The cascade pattern (Opus orchestrator → Sonnet/Haiku workers) is a core architectural pattern.
            </div>

            <div style={{ display: "grid", gap: 20, marginBottom: 32 }}>
              {MODELS.map(m => (
                <div key={m.id} style={{ background: "#fff", borderRadius: 14, border: `2px solid ${m.color}44`, overflow: "hidden" }}>
                  <div style={{ background: m.bg, padding: "16px 20px", borderBottom: `1px solid ${m.color}33`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 28 }}>{m.emoji}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 18, color: m.color }}>{m.name}</div>
                        <div style={{ fontFamily: "monospace", fontSize: 12, color: "#888", marginTop: 2 }}>{m.apiStr}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 18, color: m.color }}>{m.inputCost}</div>
                        <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase" }}>Input /MTok</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 18, color: m.color }}>{m.outputCost}</div>
                        <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase" }}>Output /MTok</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14, color: "#555" }}>{m.contextWindow}</div>
                        <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase" }}>Context</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "16px 20px" }}>
                    <div style={{ background: m.bg, borderRadius: 8, padding: "10px 14px", marginBottom: 14, borderLeft: `3px solid ${m.color}` }}>
                      <p style={{ margin: 0, fontSize: 14, color: "#333", fontStyle: "italic" }}>{m.bestFor}</p>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#22c55e", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>✅ Best For</div>
                        {m.strengths.map(s => <div key={s} style={{ fontSize: 13, color: "#333", padding: "3px 0", borderBottom: "1px solid #f5f0ea" }}>{s}</div>)}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#ef4444", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>⚠️ Not Ideal For</div>
                        {m.weaknesses.map(w => <div key={w} style={{ fontSize: 13, color: "#333", padding: "3px 0", borderBottom: "1px solid #f5f0ea" }}>{w}</div>)}
                      </div>
                    </div>
                    <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {m.extendedThinking && <Badge color="#7c3aed" bg="#f5f3ff">Extended Thinking ✓</Badge>}
                      {m.computerUse && <Badge color="#1d4ed8" bg="#eff6ff">Computer Use ✓</Badge>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e8ddd0", padding: 24 }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 18 }}>🏗️ The Cascade Pattern (Key Interview Concept)</h3>
              <p style={{ fontSize: 14, color: "#444", lineHeight: 1.7, marginBottom: 16 }}>
                In multi-agent systems, the most cost-efficient architecture uses different models for different roles. Opus acts as the <strong>orchestrator</strong>: it receives the high-level goal, breaks it into subtasks, and makes key decisions. Sonnet and Haiku act as <strong>workers</strong>: they execute specific tasks (write a paragraph, query an API, classify a transaction) under the orchestrator's direction.
              </p>
              <div style={{ background: "#f8f5f0", borderRadius: 10, padding: "16px 20px", fontFamily: "monospace", fontSize: 13, lineHeight: 2, color: "#333" }}>
                <div style={{ color: "#e85c8a", fontWeight: 700 }}>Opus 4.6 (Orchestrator)</div>
                <div style={{ marginLeft: 20, color: "#666" }}>→ Receives: "Process this month's finances"</div>
                <div style={{ marginLeft: 20, color: "#666" }}>→ Plans: [extract invoices, match transactions, flag exceptions, archive]</div>
                <div style={{ marginLeft: 20, color: "#666" }}>→ Delegates to sub-agents:</div>
                <div style={{ marginLeft: 40, color: "#3aa8c8", fontWeight: 700 }}>Haiku 4.5 (Worker: Invoice Extraction)</div>
                <div style={{ marginLeft: 60, color: "#666" }}>→ Parses 50 invoice emails → returns structured JSON</div>
                <div style={{ marginLeft: 40, color: "#e8a838", fontWeight: 700 }}>Sonnet 4.5 (Worker: Matching + Narrative)</div>
                <div style={{ marginLeft: 60, color: "#666" }}>→ Fuzzy-matches transactions, drafts exception report</div>
                <div style={{ marginLeft: 20, color: "#e85c8a" }}>→ Opus reviews exceptions, approves or escalates</div>
              </div>
            </div>
          </div>
        )}

        {/* ── MCP GUIDE ── */}
        {activeTab === "mcp" && (
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 4 }}>MCP Integration Guide</h2>
            <p style={{ color: "#666", marginBottom: 8, fontSize: 15 }}>Model Context Protocol — Anthropic's open standard, now donated to the Linux Foundation. Adopted by OpenAI, Google, Microsoft.</p>
            <div style={{ background: "#f0fafd", border: "1px solid #3aa8c833", borderRadius: 10, padding: "14px 16px", marginBottom: 28, fontSize: 14, color: "#0e4a5e" }}>
              <strong>Why MCP matters for your resume:</strong> MCP is the de facto standard for connecting AI agents to external systems. 10,000+ public MCP servers exist. OpenAI and Google have both adopted it. If you can explain and implement MCP, you're demonstrating fluency with the infrastructure layer of modern AI agent development.
            </div>

            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e8ddd0", padding: 24, marginBottom: 24 }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 17 }}>🔌 The Three MCP Primitives (Must Know)</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                {[
                  { name: "Tools", control: "Model-controlled", desc: "Functions the model can call to take actions: query a database, send an email, post to Discord. Claude decides when to call them based on the task.", color: "#e85c8a", bg: "#fff0f5", icon: "🔧" },
                  { name: "Resources", control: "App-controlled", desc: "Data that the host application loads into context: your rescue log, mission docs, protocol files. App decides what to include, not the model.", color: "#e8a838", bg: "#fef9ee", icon: "📁" },
                  { name: "Prompts", control: "User-controlled", desc: "Reusable prompt templates the user can invoke: 'generate monthly report', 'draft grant application'. User selects from a menu of prepared workflows.", color: "#3aa8c8", bg: "#f0fafd", icon: "💬" }
                ].map(p => (
                  <div key={p.name} style={{ background: p.bg, borderRadius: 10, padding: "14px 16px", border: `1px solid ${p.color}33` }}>
                    <div style={{ fontSize: 22, marginBottom: 6 }}>{p.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: p.color }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#888", fontFamily: "monospace", marginBottom: 8 }}>{p.control}</div>
                    <p style={{ margin: 0, fontSize: 13, color: "#444", lineHeight: 1.5 }}>{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <h3 style={{ fontSize: 18, marginBottom: 16 }}>Your MCP Server Map</h3>
            <div style={{ display: "grid", gap: 14 }}>
              {MCP_SERVERS.map(mcp => {
                const linkedProjects = PROJECTS.filter(p => p.mcpServers.includes(mcp.id));
                return (
                  <div key={mcp.id} style={{ background: "#fff", borderRadius: 12, padding: "18px 20px", border: "1px solid #e8ddd0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 24 }}>{mcp.icon}</span>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{mcp.name}</div>
                          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#666" }}>{mcp.desc}</p>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {mcp.officialServer ? <Badge color="#166534" bg="#f0fdf4">Official MCP Server</Badge> : <Badge color="#7c3aed" bg="#faf5ff">Build Custom</Badge>}
                      </div>
                    </div>
                    {linkedProjects.length > 0 && (
                      <div style={{ marginTop: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 12, color: "#888" }}>Used in:</span>
                        {linkedProjects.map(p => <Badge key={p.id} color="#555" bg="#f5f0ea">{p.icon} {p.name}</Badge>)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e8ddd0", padding: 24, marginTop: 24 }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 17 }}>💡 Key MCP Concepts for Interviews</h3>
              {[
                { q: "What problem does MCP solve?", a: "The N×M integration problem. Before MCP, each AI agent needed custom connectors for each data source: N agents × M data sources = N×M integrations. MCP is a universal protocol — implement it once per agent, connect to any MCP server." },
                { q: "How does MCP differ from tool/function calling?", a: "Tool calling is request-scoped: you define functions inline per API call. MCP is protocol-based with persistent state: servers maintain connection state, tools are discovered dynamically, and results are managed across multi-step workflows." },
                { q: "What are the security considerations?", a: "Prompt injection via untrusted MCP servers, tool permission combinations that enable data exfiltration, and lookalike tools that silently replace trusted ones. Best practice: only use verified MCP servers, apply principle of least privilege for tool permissions." },
                { q: "What transport does MCP use?", a: "JSON-RPC 2.0. HTTP is the recommended transport for remote servers (as of 2025, replacing the deprecated SSE transport). Stdio is used for local/subprocess servers." }
              ].map((item, i) => (
                <div key={i} style={{ padding: "14px 0", borderBottom: "1px solid #f5f0ea" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#3aa8c8", marginBottom: 6 }}>{item.q}</div>
                  <p style={{ margin: 0, fontSize: 14, color: "#444", lineHeight: 1.6 }}>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── RESUME ── */}
        {activeTab === "resume" && (
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 4 }}>Resume Builder</h2>
            <p style={{ color: "#666", marginBottom: 28, fontSize: 15 }}>Mark projects complete to track your skill progression. These map directly to Anthropic and AI Engineering job requirements.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
              <div style={{ background: "#fff", borderRadius: 12, padding: 20, border: "1px solid #e8ddd0" }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 15, color: "#22c55e" }}>✅ Unlocked ({unlockedSkills.size})</h3>
                {unlockedSkills.size === 0 ? <p style={{ color: "#aaa", fontSize: 14 }}>Complete projects to unlock skills</p> : [...unlockedSkills].map(s => <div key={s} style={{ padding: "6px 10px", background: "#f0fdf4", borderRadius: 6, fontSize: 12, marginBottom: 5, color: "#166534", fontFamily: "monospace" }}>✓ {s}</div>)}
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: 20, border: "1px solid #e8ddd0" }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 15, color: "#888" }}>⏳ Remaining ({allSkills.length - unlockedSkills.size})</h3>
                {[...allSkills].filter(s => !unlockedSkills.has(s)).map(s => <div key={s} style={{ padding: "6px 10px", background: "#f5f5f5", borderRadius: 6, fontSize: 12, marginBottom: 5, color: "#666", fontFamily: "monospace" }}>○ {s}</div>)}
              </div>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {PROJECTS.map(p => (
                <div key={p.id} style={{ background: "#fff", borderRadius: 10, padding: "14px 18px", border: "1px solid #e8ddd0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{p.icon} {p.name}</div>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{p.resumeSkills.map(s => <Badge key={s} color="#92400e" bg="#fef9ee" mono>{s}</Badge>)}</div>
                  </div>
                  <button onClick={() => toggleComplete(p.id)} style={{ padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, background: completed.has(p.id) ? "#22c55e" : "#f0ebe3", color: completed.has(p.id) ? "#fff" : "#666", flexShrink: 0, transition: "all 0.2s" }}>{completed.has(p.id) ? "✓ Done" : "Mark Done"}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ANTHROPIC INTERVIEW ── */}
        {activeTab === "interview" && (
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 4 }}>Anthropic Interview Prep</h2>
            <p style={{ color: "#666", marginBottom: 8, fontSize: 15 }}>Technical Q&A covering MCP, model selection, agent architecture, and Anthropic's mission. These come up in technical screens.</p>
            <div style={{ background: "#fff0f5", border: "1px solid #e85c8a44", borderRadius: 10, padding: "14px 16px", marginBottom: 24, fontSize: 14, color: "#7c1a3e" }}>
              <strong>Anthropic interview tip:</strong> They care deeply about <em>safety-aware reasoning</em> — not just can you build it, but how do you think about human oversight, hallucination risks, and responsible deployment. Weave this into your answers about your rescue projects.
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              {qaTags.map(tag => (
                <button key={tag} onClick={() => setQAFilter(tag)} style={{ padding: "7px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, background: qaFilter === tag ? "#2d1f0e" : "#f0ebe3", color: qaFilter === tag ? "#fff" : "#555", transition: "all 0.2s" }}>{tag}</button>
              ))}
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {ANTHROPIC_QA.filter(q => qaFilter === "All" || q.tag === qaFilter).map((item, i) => (
                <div key={i} style={{ background: "#fff", borderRadius: 12, border: "1px solid #e8ddd0", overflow: "hidden" }}>
                  <div style={{ padding: "16px 20px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }} onClick={() => setExpandedQA(expandedQA === i ? null : i)}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4, flexWrap: "wrap" }}>
                        <Badge color={item.tag === "MCP" ? "#3aa8c8" : item.tag === "Models" ? "#e8a838" : item.tag === "Agents" ? "#e85c8a" : item.tag === "API" ? "#22c55e" : "#8b5cf6"} bg={item.tag === "MCP" ? "#f0fafd" : item.tag === "Models" ? "#fef9ee" : item.tag === "Agents" ? "#fff0f5" : item.tag === "API" ? "#f0fdf4" : "#faf5ff"}>{item.tag}</Badge>
                      </div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: "#2d1f0e" }}>{item.q}</p>
                    </div>
                    <span style={{ color: "#bbb", fontSize: 18, flexShrink: 0, marginTop: 4 }}>{expandedQA === i ? "▲" : "▼"}</span>
                  </div>
                  {expandedQA === i && (
                    <div style={{ padding: "0 20px 20px", borderTop: "1px solid #f5f0ea" }}>
                      <p style={{ margin: "16px 0 0", fontSize: 14, lineHeight: 1.8, color: "#333" }}>{item.a}</p>
                      <div style={{ marginTop: 14, background: "#f5f5f5", borderRadius: 8, padding: "12px 14px", borderLeft: "3px solid #e85c8a" }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#e85c8a", marginBottom: 4 }}>Connect to your rescue work:</div>
                        <p style={{ margin: 0, fontSize: 13, color: "#555", fontStyle: "italic", lineHeight: 1.5 }}>
                          {item.tag === "MCP" && "In my Purrfect Catpanion project, I used MCP to connect the same Claude agent to Google Sheets, Discord, and Gmail — demonstrating the 'implement once, connect many' advantage in a real production use case."}
                          {item.tag === "Models" && "I applied this thinking throughout the rescue AI system — Haiku for the Discord Q&A bot (high volume, structured lookups), Sonnet for social media captions (quality writing matters), Opus for grant applications (high-stakes, persuasive documents)."}
                          {item.tag === "Anthropic" && "Working with Claude's APIs made this concrete for me — I noticed Claude pushes back on ambiguous instructions and asks for clarification rather than guessing, which is exactly what you want in autonomous agents making real-world changes to a rescue's records."}
                          {item.tag === "Agents" && "In the rescue records agent, I designed the orchestrator to always confirm destructive operations (deleting a record, marking a cat as deceased) before execution — a human-in-the-loop pattern that reflects Anthropic's approach to safe agentic systems."}
                          {item.tag === "API" && "I implemented prompt caching for the Alma bot's knowledge base — the 50K-token protocol document was cached, reducing per-query costs by ~90% and making the always-on bot economically sustainable for a volunteer rescue."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
