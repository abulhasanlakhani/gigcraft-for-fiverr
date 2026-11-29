import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export type SupportedHarness = "claude" | "copilot" | "antigravity" | "codex";
export type HarnessTarget = SupportedHarness | "all";

export const OFFICIAL_FIVERR_MCP_URL = "https://mcp.fiverr.com/mcp";
export const COMPANION_PACKAGE_NAME = "gigcraft-for-fiverr";

export interface HarnessConfigPlan {
  harness: SupportedHarness;
  configPath: string;
  format: "json" | "toml";
  action: "create" | "update" | "unchanged";
  content: string;
  skillInstallHint: string;
  warning?: string;
}

export interface SetupOptions {
  harness: HarnessTarget;
  scope: "global" | "workspace";
  dryRun: boolean;
  workspaceDir?: string;
  homeDir?: string;
  env?: NodeJS.ProcessEnv;
  companionCommand?: string;
  companionArgs?: string[];
}

export interface SetupResult {
  dryRun: boolean;
  plans: HarnessConfigPlan[];
}

function getCompanionServerSpec(options: SetupOptions): {
  command: string;
  args: string[];
} {
  return {
    command: options.companionCommand ?? "npx",
    args: options.companionArgs ?? ["-y", COMPANION_PACKAGE_NAME, "serve"],
  };
}

function resolveTargetConfigPath(
  harness: SupportedHarness,
  scope: "global" | "workspace",
  workspaceDir: string,
  homeDir: string,
  env: NodeJS.ProcessEnv,
): { configPath: string; format: "json" | "toml"; skillInstallHint: string } {
  switch (harness) {
    case "antigravity":
      return {
        configPath:
          scope === "workspace"
            ? path.join(workspaceDir, "mcp_config.json")
            : path.join(homeDir, ".gemini", "config", "mcp_config.json"),
        format: "json",
        skillInstallHint:
          "Install skills to .agents/skills/ or install this repo as an Antigravity plugin (plugin.json + mcp_config.json).",
      };
    case "copilot": {
      const copilotHome = env.COPILOT_HOME?.trim() || path.join(homeDir, ".copilot");
      return {
        configPath:
          scope === "workspace"
            ? path.join(workspaceDir, ".mcp.json")
            : path.join(copilotHome, "mcp-config.json"),
        format: "json",
        skillInstallHint:
          "Copy or symlink .agents/skills/* (also supported via .github/skills/ or `npx skills add`).",
      };
    }
    case "claude":
      return {
        configPath:
          scope === "workspace"
            ? path.join(workspaceDir, ".mcp.json")
            : path.join(homeDir, ".claude.json"),
        format: "json",
        skillInstallHint:
          "Use `.claude-plugin/plugin.json` or `npx skills add` to install into `.claude/skills/`. Alternatively run `claude mcp add --transport http fiverr https://mcp.fiverr.com/mcp`.",
      };
    case "codex":
      return {
        configPath:
          scope === "workspace"
            ? path.join(workspaceDir, ".codex", "config.toml")
            : path.join(homeDir, ".codex", "config.toml"),
        format: "toml",
        skillInstallHint:
          "Codex reads skills automatically from `.agents/skills/` (or `~/.codex/skills/`).",
      };
  }
}

function mergeJsonMcpConfig(
  existingRaw: string | null,
  harness: SupportedHarness,
  companion: { command: string; args: string[] },
): { content: string; changed: boolean } {
  let root: Record<string, unknown> = {};
  if (existingRaw && existingRaw.trim().length > 0) {
    const parsed = JSON.parse(existingRaw) as unknown;
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new Error("Existing JSON MCP config is not a JSON object.");
    }
    root = { ...(parsed as Record<string, unknown>) };
  }

  const existingServers =
    typeof root.mcpServers === "object" &&
    root.mcpServers !== null &&
    !Array.isArray(root.mcpServers)
      ? { ...(root.mcpServers as Record<string, unknown>) }
      : {};

  // Antigravity uses { "url": "..." }; Claude/Copilot accept { "type": "http", "url": "..." }
  const fiverrEntry =
    harness === "antigravity"
      ? { url: OFFICIAL_FIVERR_MCP_URL }
      : { type: "http", url: OFFICIAL_FIVERR_MCP_URL };

  const companionEntry =
    harness === "antigravity"
      ? { command: companion.command, args: companion.args }
      : { type: "stdio", command: companion.command, args: companion.args };

  const mergedServers: Record<string, unknown> = {
    ...existingServers,
    fiverr: fiverrEntry,
    "gigcraft-for-fiverr": companionEntry,
  };

  const merged = {
    ...root,
    mcpServers: mergedServers,
  };

  const formatted = `${JSON.stringify(merged, null, 2)}\n`;
  const changed = existingRaw === null || existingRaw.trim() !== formatted.trim();
  return { content: formatted, changed };
}

function formatTomlString(value: string): string {
  return JSON.stringify(value);
}

function buildCodexTomlBlock(companion: { command: string; args: string[] }): string {
  const argsList = companion.args.map(formatTomlString).join(", ");
  return [
    "# BEGIN gigcraft-for-fiverr managed MCP servers",
    "[mcp_servers.fiverr]",
    `url = ${formatTomlString(OFFICIAL_FIVERR_MCP_URL)}`,
    "",
    '[mcp_servers."gigcraft-for-fiverr"]',
    `command = ${formatTomlString(companion.command)}`,
    `args = [${argsList}]`,
    "# END gigcraft-for-fiverr managed MCP servers",
  ].join("\n");
}

function mergeCodexTomlConfig(
  existingRaw: string | null,
  companion: { command: string; args: string[] },
): { content: string; changed: boolean } {
  const block = buildCodexTomlBlock(companion);
  const markerRegex =
    /# BEGIN gigcraft-for-fiverr managed MCP servers[\s\S]*?# END gigcraft-for-fiverr managed MCP servers/;

  let next: string;
  if (!existingRaw || existingRaw.trim().length === 0) {
    next = `${block}\n`;
  } else if (markerRegex.test(existingRaw)) {
    next = `${existingRaw.replace(markerRegex, block).trimEnd()}\n`;
  } else {
    const trimmed = existingRaw.trimEnd();
    next = `${trimmed}\n\n${block}\n`;
  }

  const changed = existingRaw === null || existingRaw.trim() !== next.trim();
  return { content: next, changed };
}

async function readFileIfExists(
  filePath: string,
  allowPermissionFallback: boolean,
): Promise<{ content: string | null; warning?: string }> {
  try {
    return { content: await fs.readFile(filePath, "utf8") };
  } catch (error: unknown) {
    const code = (error as NodeJS.ErrnoException | undefined)?.code;
    if (code === "ENOENT") {
      return { content: null };
    }
    if (allowPermissionFallback && (code === "EPERM" || code === "EACCES")) {
      return {
        content: null,
        warning: `Could not read existing file (${code}); showing standalone preview config.`,
      };
    }
    throw error;
  }
}

export async function runHarnessSetup(options: SetupOptions): Promise<SetupResult> {
  const harnesses: SupportedHarness[] =
    options.harness === "all"
      ? ["claude", "copilot", "antigravity", "codex"]
      : [options.harness];

  const workspaceDir = options.workspaceDir ?? process.cwd();
  const homeDir = options.homeDir ?? os.homedir();
  const env = options.env ?? process.env;
  const companion = getCompanionServerSpec(options);

  const plans: HarnessConfigPlan[] = [];

  for (const harness of harnesses) {
    const { configPath, format, skillInstallHint } = resolveTargetConfigPath(
      harness,
      options.scope,
      workspaceDir,
      homeDir,
      env,
    );

    const readResult = await readFileIfExists(configPath, options.dryRun);
    const existingRaw = readResult.content;
    const merged =
      format === "toml"
        ? mergeCodexTomlConfig(existingRaw, companion)
        : mergeJsonMcpConfig(existingRaw, harness, companion);

    const action: HarnessConfigPlan["action"] =
      existingRaw === null ? "create" : merged.changed ? "update" : "unchanged";

    if (!options.dryRun && action !== "unchanged") {
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      await fs.writeFile(configPath, merged.content, "utf8");
    }

    plans.push({
      harness,
      configPath,
      format,
      action,
      content: merged.content,
      skillInstallHint,
      warning: readResult.warning,
    });
  }

  return {
    dryRun: options.dryRun,
    plans,
  };
}
