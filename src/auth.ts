import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// Where `ant auth login` stores its sign-in (tokens live in credentials/<profile>.json).
export function anthropicConfigDir(): string {
  if (process.env.ANTHROPIC_CONFIG_DIR) return process.env.ANTHROPIC_CONFIG_DIR;
  if (process.platform === "win32" && process.env.APPDATA) return join(process.env.APPDATA, "Anthropic");
  return join(homedir(), ".config", "anthropic");
}

// True if an `ant auth login` profile exists. We only check that the file is
// there; the Agent SDK reads it and refreshes the token itself.
export function hasAntProfile(): boolean {
  const dir = join(anthropicConfigDir(), "credentials");
  try {
    return existsSync(dir) && readdirSync(dir).some((f) => f.endsWith(".json"));
  } catch {
    return false;
  }
}

export function hasAnthropicCredentials(): boolean {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || hasAntProfile());
}

export const NO_CREDENTIALS_HELP = [
  "Error: no Anthropic credentials found.",
  "Sign in with: ant auth login   (install: brew install anthropics/tap/ant)",
  "Or set an API key: export ANTHROPIC_API_KEY=sk-ant-...",
].join("\n");
