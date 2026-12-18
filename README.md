<pre>
████████╗██╗ ██████╗██╗  ██╗███████╗████████╗
╚══██╔══╝██║██╔════╝██║ ██╔╝██╔════╝╚══██╔══╝
   ██║   ██║██║     █████╔╝ █████╗     ██║
   ██║   ██║██║     ██╔═██╗ ██╔══╝     ██║
   ██║   ██║╚██████╗██║  ██╗███████╗   ██║
   ╚═╝   ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝   ╚═╝
  ███████╗███╗   ██╗██╗  ██╗ █████╗ ███╗   ██╗ ██████╗███████╗██████╗
  ██╔════╝████╗  ██║██║  ██║██╔══██╗████╗  ██║██╔════╝██╔════╝██╔══██╗
  █████╗  ██╔██╗ ██║███████║███████║██╔██╗ ██║██║     █████╗  ██████╔╝
  ██╔══╝  ██║╚██╗██║██╔══██║██╔══██║██║╚██╗██║██║     ██╔══╝  ██╔══██╗
  ███████╗██║ ╚████║██║  ██║██║  ██║██║ ╚████║╚██████╗███████╗██║  ██║
  ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝╚══════╝╚═╝  ╚═╝
</pre>

**One-click ticket enrichment powered by the Claude Agent SDK and MCP.**

A Chrome extension + local server that turns sparse Linear tickets into comprehensive, AI-actionable specs by pulling context from every tool your team already uses.

---

## Quick Start

> [!IMPORTANT]
> **Ticket Enhancer has two parts, and you need both.** The Chrome extension is just the button. The actual work happens in a small server that runs on your machine. **Start the local server first**, then install the extension.

### Let your agent set it up

Paste this into Claude Code, Cursor, Codex, or whatever coding agent you use:

```text
Set up Ticket Enhancer (https://github.com/nemoblackburn/ticket-enhancer) for me.
Keep replies short: one line per step. Only stop when you need something from me.

1. Check that Node.js 18+ and Claude Code are installed.
2. Linear is required: make sure ~/.claude.json has a Linear entry under mcpServers
   (https://mcp.linear.app/mcp). Back up the file before you add it, then tell me
   to sign in with /mcp in Claude Code. Don't add any other servers.
3. Check if I'm signed in to Anthropic: run `ant auth status` (install it with
   `brew install anthropics/tap/ant` if missing). If there's no active credential,
   tell me to run `ant auth login` in my terminal. Never ask me for an API key.
4. Once I'm signed in, run `npx ticket-enhancer` in its own terminal and check
   that http://localhost:7842/health responds.
5. Give me the Chrome extension link:
   https://chromewebstore.google.com/detail/ticket-enhancer/fhakebkacibibhaibdnlgdmiodkkknpf
```

Or do it yourself:

### Before you start

- [Node.js](https://nodejs.org/) 18+
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) with the MCP servers you want to pull context from (Linear, Notion, Slack, Sentry, etc.). Run `/mcp` in Claude Code to add them.
- An [Anthropic Console](https://console.anthropic.com/) account. You'll sign in with your browser; there's no API key to copy. Usage is billed to your Console account, not a Claude subscription. If you're on a Max, Ultra or Team plan, you can link its monthly API credits to your Console organization on claude.ai under Settings → Billing.

### Step 1: Start the local server

```bash
npx ticket-enhancer
```

The setup wizard checks for Claude Code and your MCP servers. If you're not signed in to Anthropic, it installs the [`ant` CLI](https://github.com/anthropics/anthropic-cli) and opens your browser to sign in (or you can paste an API key instead). Then it starts the server at `http://localhost:7842`. **Keep this terminal open** while you use the extension.

### Step 2: Install the Chrome extension

**[Install Ticket Enhancer from the Chrome Web Store](https://chromewebstore.google.com/detail/ticket-enhancer/fhakebkacibibhaibdnlgdmiodkkknpf)**

It connects to `http://localhost:7842` by default, so there's nothing to configure.

### Step 3: Enhance a ticket

Open any ticket on [linear.app](https://linear.app) and click **Enhance**. If the button says the server isn't running, go back to Step 1.

---

## The Problem

Your AI is only as good as the context it has access to.

Most teams have context scattered across 7+ tools: specs in Notion, discussions in Slack, bugs in Sentry, metrics in Metabase, designs in Figma, meeting transcripts in Granola. When a PM writes a ticket, they either work from memory or surf across the stack of tools. When an engineer picks it up, they likely have to continue surfing to fill in gaps before they can start building.

And when AI agents try to implement those tickets? They hallucinate requirements because the ticket says "add dark mode" with no other context.

**Ticket Enhancer solves this by connecting all your tools through MCP and using Claude to synthesize the full picture, automatically.**

The result: tickets that are detailed enough for both humans and AI agents to execute. What used to take 30 minutes of manual context-gathering now takes a few minutes and one click.

> Context at scale = velocity that compounds.

---

## How It Works

```mermaid
graph LR
    A["Chrome Extension<br/>(Linear UI)"] -->|SSE| B["Server<br/>(Fly.io)"]
    B --> C["Claude Agent SDK<br/>+ MCP"]
    C --> D["Linear"]
    C --> E["Notion"]
    C --> F["Slack"]
    C --> G["Sentry"]
    C --> H["Granola"]
    C --> I["Figma"]
    C --> J["Metabase"]
```

1. You click **Enhance** on any Linear ticket
2. The server spins up a Claude agent with MCP access to your tools
3. The agent reads the ticket, searches meeting notes, Slack threads, Sentry errors, Notion specs, and more
4. It synthesizes everything into a structured, actionable ticket description
5. It updates the Linear ticket directly while you watch the progress panel

The Chrome extension streams real-time progress via SSE, showing you exactly which tools the agent is using.

---

## What Gets Enhanced

The agent rewrites tickets into a consistent format:

- **Summary**: Clear 2-3 sentence description of what and why
- **Context**: Decisions from meetings, Slack discussions, and stakeholder input
- **Requirements**: Specific acceptance criteria an AI agent could implement from
- **Technical Notes**: Sentry errors, file paths, API endpoints, architectural context
- **References**: Links to Notion specs, Slack threads, Sentry issues (linked, not copied)

Tickets become consumable by both humans reviewing them and AI coding agents implementing them.

---

## Running from Source

Use this if you want to hack on Ticket Enhancer, load the extension unpacked, or deploy your own server. Most people should use the [Quick Start](#quick-start) above instead.

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- An Anthropic Console account: sign in with `ant auth login` ([install `ant`](https://github.com/anthropics/anthropic-cli)), or use an [API key](https://console.anthropic.com/)
- [Claude Desktop](https://claude.ai/download) or [Claude Code](https://docs.anthropic.com/en/docs/claude-code) with MCP servers configured
- Chrome or Chromium browser

### 1. Clone and install

```bash
git clone https://github.com/nemoblackburn/ticket-enhancer.git
cd ticket-enhancer
npm install
cp .env.example .env
```

Then sign in to Anthropic:

```bash
ant auth login
```

Or, to use an API key instead, uncomment `ANTHROPIC_API_KEY` in `.env` and add your key.

### 2. Configure MCP servers

**For local development**, the server reads MCP config from your Claude Desktop / Claude Code settings (`~/.claude.json`). Make sure you have the MCP servers you want connected there (Linear, Notion, Slack, Sentry, etc.).

**For remote deployment** (Fly.io), set `MCP_MODE=remote` and provide individual MCP server URLs as environment variables. See [Deploying to Fly.io](#deploying-to-flyio) below.

### 3. Start the server

```bash
npm run serve
```

The server runs at `http://localhost:7842` by default.

### 4. Install the Chrome extension

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** and select the `extension/` folder
4. Click the extension icon and set **Server URL** to `http://localhost:7842`
5. Leave Auth Token empty for local dev

### 5. Enhance a ticket

1. Open any ticket on [linear.app](https://linear.app)
2. Click the **Enhance** button that appears in the ticket header
3. Watch the progress panel as the agent pulls context from your tools
4. The ticket description gets updated automatically

---

## CLI Usage

You can also enhance tickets from the command line without the Chrome extension:

```bash
# Single ticket
npm run enhance ENG-123

# Batch: multiple tickets at once
npm run batch ENG-123 ENG-124 ENG-125

# Batch with concurrency
CONCURRENCY=3 npm run batch ENG-123 ENG-124 ENG-125 ENG-126 ENG-127
```

---

## Configuration

All configuration is via environment variables (`.env` file for local dev):

| Variable | Default | Description |
|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | *none* | Your Anthropic API key. Not needed if you've signed in with `ant auth login` |
| `MODEL` | `claude-sonnet-4-5-20250929` | Claude model to use |
| `MAX_TURNS` | `50` | Max agent conversation turns per ticket |
| `MAX_BUDGET_USD` | `5.00` | Max spend per ticket enhancement |
| `AUTH_TOKEN` | *none* | Bearer token for the `/enhance` endpoint |
| `MCP_MODE` | `local` | `local` (reads ~/.claude.json) or `remote` (reads env vars) |
| `CONCURRENCY` | `1` | Batch mode: how many tickets to process in parallel |

When `MCP_MODE=remote`, also set:

| Variable | Description |
|----------|-------------|
| `MCP_LINEAR_URL` | Linear MCP endpoint |
| `MCP_NOTION_URL` | Notion MCP endpoint |
| `MCP_SENTRY_URL` | Sentry MCP endpoint |
| `MCP_GRANOLA_URL` | Granola MCP endpoint |
| `MCP_SLACK_URL` | Slack MCP endpoint |
| `MCP_FIGMA_URL` | Figma MCP endpoint |
| `MCP_METABASE_URL` | Metabase MCP endpoint |

---

## Deploying to Fly.io

The server is Docker-ready and configured for Fly.io:

```bash
# Install Fly CLI if you haven't
brew install flyctl

# Launch (first time)
fly launch

# Set secrets
fly secrets set ANTHROPIC_API_KEY=sk-ant-your-key
fly secrets set AUTH_TOKEN=your-secret-token
fly secrets set MCP_LINEAR_URL=https://mcp.linear.app/mcp
fly secrets set MCP_NOTION_URL=https://mcp.notion.com/mcp
fly secrets set MCP_SENTRY_URL=https://mcp.sentry.dev/mcp
fly secrets set MCP_GRANOLA_URL=https://mcp.granola.ai/mcp
# ... add any other MCP server URLs

# Deploy
fly deploy
```

Then update the Chrome extension settings to point at your Fly.io URL (`https://your-app.fly.dev`) and set the auth token.

> **Note:** The Dockerfile runs as a non-root user. This is required because the Claude Agent SDK refuses to run with `--dangerously-skip-permissions` as root for security reasons.

---

## Project Structure

```
ticket-enhancer/
├── src/
│   ├── server.ts      # HTTP server with SSE streaming (/enhance endpoint)
│   ├── enhance.ts     # CLI: enhance a single ticket
│   ├── batch.ts       # CLI: enhance multiple tickets with concurrency
│   └── prompt.ts      # System prompt and ticket enhancement instructions
├── extension/
│   ├── manifest.json   # Chrome extension manifest (Manifest V3)
│   ├── content.js      # Injected into Linear: button + progress panel
│   ├── styles.css      # Extension UI styles
│   ├── options.html/js # Extension settings (server URL + auth token)
│   └── icon*.png       # Extension icons
├── Dockerfile          # Production container (non-root user)
├── fly.toml            # Fly.io deployment config
└── .env.example        # All configuration options documented
```

---

## Supported MCP Connections

| Service | What it pulls |
|---------|--------------|
| **Linear** | Ticket details, comments, labels, project context |
| **Notion** | Meeting notes, PRDs, specs, technical docs |
| **Granola** | Meeting transcripts and discussion context |
| **Slack** | Thread discussions, decisions, announcements |
| **Sentry** | Error reports, stack traces, bug context |
| **Figma** | Design context and component references |
| **Metabase** | Metrics, saved queries, dashboard data |

The agent prioritizes meeting notes (Notion, then Granola) as the richest source of decisions and context, then cross-references other tools based on what the ticket needs.

---

## Why I Built This

I lead product at a startup where velocity matters. We were already using Claude Code and Cursor across the engineering team, but the outputs were inconsistent because the inputs (tickets) were inconsistent.

The insight was simple: **optimizing for AI means accelerating your team.** When tickets have rich context, AI executes perfectly. When they don't, everyone (human and AI) wastes time asking clarifying questions.

So I built a context machine. One interface, all company knowledge, accessible via MCP. PMs write useful tickets in 3 minutes instead of 30. Engineers understand the full "why" without Slack archaeology. New hires onboard in hours by chatting with an LLM about past strategy and metrics.

Every ticket enriched makes future ones discoverable. Context at scale is velocity that compounds.

*[Original thread on X](https://x.com/nemoblackburn/status/2011838393223926123)*

---

## License

MIT
