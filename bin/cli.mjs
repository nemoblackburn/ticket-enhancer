#!/usr/bin/env node

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import * as readline from "node:readline/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverPath = join(__dirname, "..", "src", "server.ts");

// Find tsx binary — npx may hoist node_modules, so try multiple locations
function findTsx() {
  const candidates = [
    join(__dirname, "..", "node_modules", ".bin", "tsx"),  // standard
    join(__dirname, "..", "..", ".bin", "tsx"),             // hoisted by npx
  ];
  const found = candidates.find((p) => existsSync(p));
  if (found) return found;
  return "tsx";
}

const dim = (s) => `\x1b[2m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const purple = (s) => `\x1b[38;5;141m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;

// ── ASCII banner ─────────────────────────────────────────────────
console.log(`
  ${purple(`████████╗██╗ ██████╗██╗  ██╗███████╗████████╗`)}
  ${purple(`╚══██╔══╝██║██╔════╝██║ ██╔╝██╔════╝╚══██╔══╝`)}
  ${purple(`   ██║   ██║██║     █████╔╝ █████╗     ██║`)}
  ${purple(`   ██║   ██║██║     ██╔═██╗ ██╔══╝     ██║`)}
  ${purple(`   ██║   ██║╚██████╗██║  ██╗███████╗   ██║`)}
  ${purple(`   ╚═╝   ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝   ╚═╝`)}
  ${dim(`  ███████╗███╗   ██╗██╗  ██╗ █████╗ ███╗   ██╗ ██████╗███████╗██████╗`)}
  ${dim(`  ██╔════╝████╗  ██║██║  ██║██╔══██╗████╗  ██║██╔════╝██╔════╝██╔══██╗`)}
  ${dim(`  █████╗  ██╔██╗ ██║███████║███████║██╔██╗ ██║██║     █████╗  ██████╔╝`)}
  ${dim(`  ██╔══╝  ██║╚██╗██║██╔══██║██╔══██║██║╚██╗██║██║     ██╔══╝  ██╔══██╗`)}
  ${dim(`  ███████╗██║ ╚████║██║  ██║██║  ██║██║ ╚████║╚██████╗███████╗██║  ██║`)}
  ${dim(`  ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝╚══════╝╚═╝  ╚═╝`)}

  ${dim(`Enhance your Linear tickets with context from all your tools.`)}
`);

// ── Multi-step onboarding ────────────────────────────────────────
// Auto-detect what's already set up, only ask when something is missing.

const claudeConfigPath = join(homedir(), ".claude.json");
const hasClaudeCode = existsSync(claudeConfigPath);

let hasMcpServers = false;
let mcpServerNames = [];
if (hasClaudeCode) {
  try {
    const config = JSON.parse(readFileSync(claudeConfigPath, "utf-8"));
    mcpServerNames = Object.keys(config.mcpServers || {});
    hasMcpServers = mcpServerNames.length > 0;
  } catch {}
}

// Anthropic credentials: an API key/token in the environment, or an
// `ant auth login` sign-in (the Agent SDK reads that profile itself).
function anthropicConfigDir() {
  if (process.env.ANTHROPIC_CONFIG_DIR) return process.env.ANTHROPIC_CONFIG_DIR;
  if (process.platform === "win32" && process.env.APPDATA) return join(process.env.APPDATA, "Anthropic");
  return join(homedir(), ".config", "anthropic");
}
function hasAntProfile() {
  const dir = join(anthropicConfigDir(), "credentials");
  try {
    return existsSync(dir) && readdirSync(dir).some((f) => f.endsWith(".json"));
  } catch {
    return false;
  }
}
function commandExists(cmd) {
  return spawnSync("which", [cmd], { stdio: "ignore" }).status === 0;
}
// Run a command attached to this terminal (so browser sign-in prompts work).
function runInteractive(cmd, args) {
  return spawnSync(cmd, args, { stdio: "inherit" }).status === 0;
}

const hasEnvKey = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const hasApiKey = hasEnvKey || hasAntProfile();

// Only show setup flow if something is missing
if (!hasClaudeCode || !hasMcpServers || !hasApiKey) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log(`  ${bold("Setup")}\n`);
  console.log(dim(`  Ticket Enhancer uses Claude Code's MCP servers to pull context`));
  console.log(dim(`  from your tools (Linear, Notion, Slack, Sentry, etc.).\n`));

  // ── Step 1: Claude Code ──────────────────────────────────────
  if (hasClaudeCode) {
    console.log(`  ${green("✓")} Claude Code ${dim("— ~/.claude.json found")}`);
  } else {
    console.log(`  ${yellow("✗")} ${bold("Claude Code not found")}\n`);
    console.log(dim(`     Ticket Enhancer uses Claude Code's MCP servers to pull context.`));
    console.log(dim(`     Install Claude Code first, then run this again.\n`));
    console.log(`     ${dim("→")} https://docs.anthropic.com/en/docs/claude-code\n`);
    await rl.question(`  ${purple(">")} Press ENTER to open in the browser... `);
    const { exec } = await import("node:child_process");
    exec("open https://docs.anthropic.com/en/docs/claude-code");
    console.log(dim(`\n     After installing, run ${bold("npx ticket-enhancer")} again.\n`));
    rl.close();
    process.exit(0);
  }

  // ── Step 2: MCP Servers ──────────────────────────────────────
  if (hasMcpServers) {
    console.log(`  ${green("✓")} MCP servers ${dim(`— ${mcpServerNames.length} configured (${mcpServerNames.join(", ")})`)}`);
  } else {
    console.log(`  ${yellow("✗")} ${bold("No MCP servers found")}\n`);
    console.log(dim(`     Add servers like Linear, Notion, Slack, or Sentry to Claude Code.`));
    console.log(dim(`     Run ${bold("/mcp")} in Claude Code to manage your MCP servers,`));
    console.log(dim(`     then run this again.\n`));
    rl.close();
    process.exit(0);
  }

  // ── Step 3: Anthropic sign-in ────────────────────────────────
  if (hasApiKey) {
    const how = hasEnvKey ? "API key set in environment" : "signed in with ant";
    console.log(`  ${green("✓")} Anthropic account ${dim(`— ${how}`)}`);
  } else {
    console.log(`\n  ${yellow("✗")} ${bold("Anthropic account")}\n`);
    console.log(dim(`     The AI agent needs access to the Claude API.`));
    console.log(dim(`     Sign in with your browser — no API key to copy.\n`));

    const answer = await rl.question(`  ${purple(">")} Sign in now? ${dim("(Y/n, or k to paste an API key instead)")} `);
    const choice = answer.trim().toLowerCase();

    if (choice === "k") {
      const key = await rl.question(`  ${purple(">")} Paste your API key: `);
      if (!key || !key.trim()) {
        console.error(`\n  API key is required.\n`);
        rl.close();
        process.exit(1);
      }
      process.env.ANTHROPIC_API_KEY = key.trim();
      console.log(`  ${green("✓")} API key saved for this session.`);
    } else if (choice === "n") {
      console.log(`\n  ${dim("Run this when you're ready, then start Ticket Enhancer again:")}`);
      console.log(`  ${bold("ant auth login")}\n`);
      rl.close();
      process.exit(0);
    } else {
      // Pause our prompt so the sign-in flow owns the terminal.
      rl.pause();

      if (!commandExists("ant")) {
        if (process.platform === "darwin" && commandExists("brew")) {
          console.log(dim(`\n     Installing the Anthropic CLI (ant)...\n`));
          if (!runInteractive("brew", ["install", "anthropics/tap/ant"])) {
            console.error(`\n  Couldn't install ant. Install it yourself, then run this again:`);
            console.error(`  https://github.com/anthropics/anthropic-cli\n`);
            rl.close();
            process.exit(1);
          }
        } else {
          console.log(`\n  Install the Anthropic CLI, then run this again:`);
          console.log(`  ${dim("→")} https://github.com/anthropics/anthropic-cli\n`);
          rl.close();
          process.exit(0);
        }
      }

      console.log(dim(`\n     Opening your browser to sign in...\n`));
      if (!runInteractive("ant", ["auth", "login"]) || !hasAntProfile()) {
        console.error(`\n  Sign-in didn't finish. Run ${bold("ant auth login")}, then start Ticket Enhancer again.\n`);
        rl.close();
        process.exit(1);
      }
      rl.resume();
      console.log(`\n  ${green("✓")} Signed in.`);
    }
  }

  rl.close();
  console.log(`\n  ${green("All set!")} Starting server...\n`);
} else {
  // Everything auto-detected — show quick summary
  console.log(`  ${green("✓")} Claude Code  ${green("✓")} ${mcpServerNames.length} MCP servers  ${green("✓")} Anthropic account`);
  console.log("");
}

// ── Start the server ─────────────────────────────────────────────
const tsxBin = findTsx();

const child = spawn(tsxBin, [serverPath], {
  stdio: "inherit",
  env: process.env,
});

child.on("error", (err) => {
  if (err.code === "ENOENT") {
    console.error("  Could not find tsx. Try: npm install");
  } else {
    console.error(`  Failed to start server: ${err.message}`);
  }
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});

// Forward signals for clean shutdown
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
