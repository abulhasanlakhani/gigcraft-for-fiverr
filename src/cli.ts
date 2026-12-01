#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { resolveDataDir } from "./config/paths.js";
import {
  createCompanionMcpServer,
  SERVER_NAME,
  SERVER_VERSION,
} from "./server/mcp-server.js";
import { startStreamableHttpServer } from "./server/http-transport.js";
import {
  runHarnessSetup,
  type HarnessTarget,
} from "./setup/harness-setup.js";

function printHelp(): void {
  console.log(`
${SERVER_NAME} v${SERVER_VERSION}
Unofficial cross-harness Agent Skills & Companion MCP Server for Fiverr.
Not affiliated with or endorsed by Fiverr International Ltd.

USAGE:
  gigcraft-for-fiverr serve [--http] [--port <port>] [--host <host>]
  gigcraft-for-fiverr setup --harness <claude|copilot|antigravity|codex|all> [--scope global|workspace] [--with-skills] [--dry-run]
  gigcraft-for-fiverr --help | --version

COMMANDS:
  serve     Start the companion MCP server (default: stdio transport).
            Pass --http to run stateless Streamable HTTP on http://127.0.0.1:3845/mcp.
  setup     Wire both Fiverr's official MCP (https://mcp.fiverr.com/mcp) and this
            companion MCP into one or all supported agent harnesses.
            Pass --with-skills to also install all 3 bundled Agent Skills.

ENVIRONMENT:
  GIGCRAFT_DATA_DIR   Override local storage directory (default: ${resolveDataDir()})
`);
}

function getFlagValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);

  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return;
  }

  if (argv.includes("--version") || argv.includes("-v")) {
    console.log(SERVER_VERSION);
    return;
  }

  const command = argv[0] && !argv[0].startsWith("-") ? argv[0] : "serve";

  if (command === "setup") {
    const rawHarness = getFlagValue(argv, "--harness") ?? "all";
    const validHarnesses: HarnessTarget[] = [
      "claude",
      "copilot",
      "antigravity",
      "codex",
      "all",
    ];
    if (!validHarnesses.includes(rawHarness as HarnessTarget)) {
      console.error(
        `Invalid --harness value '${rawHarness}'. Expected one of: ${validHarnesses.join(", ")}`,
      );
      process.exitCode = 1;
      return;
    }

    const rawScope = getFlagValue(argv, "--scope") ?? "global";
    if (rawScope !== "global" && rawScope !== "workspace") {
      console.error(`Invalid --scope value '${rawScope}'. Expected 'global' or 'workspace'.`);
      process.exitCode = 1;
      return;
    }

    const dryRun = argv.includes("--dry-run");
    const withSkills = argv.includes("--with-skills");
    const result = await runHarnessSetup({
      harness: rawHarness as HarnessTarget,
      scope: rawScope,
      dryRun,
      withSkills,
    });

    console.log(
      dryRun
        ? `[DRY RUN] Previewing MCP config changes (${rawScope} scope):`
        : `Applied MCP config updates (${rawScope} scope):`,
    );
    for (const plan of result.plans) {
      console.log(`\n=== ${plan.harness.toUpperCase()} (${plan.action}) ===`);
      console.log(`Path:   ${plan.configPath}`);
      console.log(`Skills: ${plan.skillInstallHint}`);
      if (plan.warning) {
        console.log(`Note:   ${plan.warning}`);
      }
      if (dryRun) {
        console.log("--- Generated Config ---");
        console.log(plan.content.trimEnd());
      }
    }

    if (result.skillPlans.length > 0) {
      console.log(
        dryRun
          ? "\n[DRY RUN] Previewing bundled Agent Skills install:"
          : "\nInstalled bundled Agent Skills:",
      );
      for (const sp of result.skillPlans) {
        console.log(
          `- ${sp.targetDir} (${sp.action}) [${sp.harnesses.join(", ")}]: ${sp.skills.join(", ")}`,
        );
      }
    }
    return;
  }

  if (command === "serve") {
    const useHttp = argv.includes("--http");
    if (useHttp) {
      const portRaw = getFlagValue(argv, "--port");
      const port = portRaw ? Number.parseInt(portRaw, 10) : 3845;
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        console.error(`Invalid --port value '${portRaw}'.`);
        process.exitCode = 1;
        return;
      }
      const host = getFlagValue(argv, "--host") ?? "127.0.0.1";
      const running = await startStreamableHttpServer({ host, port });
      console.error(
        `${SERVER_NAME} v${SERVER_VERSION} listening (Streamable HTTP) at ${running.url}`,
      );
      const shutdown = async () => {
        await running.close();
        process.exit(0);
      };
      process.on("SIGINT", shutdown);
      process.on("SIGTERM", shutdown);
      return;
    }

    const server = createCompanionMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    return;
  }

  console.error(`Unknown command '${command}'. Run with --help for usage.`);
  process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
