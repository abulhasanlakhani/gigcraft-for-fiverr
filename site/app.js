(() => {
  document.documentElement.classList.add("has-js");

  const OFFICIAL_FIVERR_MCP_URL = "https://mcp.fiverr.com/mcp";

  const STANDARD_JSON_CONFIG = JSON.stringify(
    {
      mcpServers: {
        fiverr: {
          type: "http",
          url: OFFICIAL_FIVERR_MCP_URL,
        },
        "gigcraft-for-fiverr": {
          type: "stdio",
          command: "npx",
          args: ["-y", "gigcraft-for-fiverr", "serve"],
        },
      },
    },
    null,
    2,
  );

  const ANTIGRAVITY_JSON_CONFIG = JSON.stringify(
    {
      mcpServers: {
        fiverr: {
          url: OFFICIAL_FIVERR_MCP_URL,
        },
        "gigcraft-for-fiverr": {
          command: "npx",
          args: ["-y", "gigcraft-for-fiverr", "serve"],
        },
      },
    },
    null,
    2,
  );

  const CLAUDE_DESKTOP_JSON_CONFIG = JSON.stringify(
    {
      mcpServers: {
        "gigcraft-for-fiverr": {
          command: "npx",
          args: ["-y", "gigcraft-for-fiverr", "serve"],
        },
      },
    },
    null,
    2,
  );

  const CODEX_TOML_CONFIG = [
    "# BEGIN gigcraft-for-fiverr managed MCP servers",
    "[mcp_servers.fiverr]",
    'url = "https://mcp.fiverr.com/mcp"',
    "",
    '[mcp_servers."gigcraft-for-fiverr"]',
    'command = "npx"',
    'args = ["-y", "gigcraft-for-fiverr", "serve"]',
    "# END gigcraft-for-fiverr managed MCP servers",
  ].join("\n");

  const CLIENT_SPECS = {
    claude: {
      name: "Claude Code",
      cliHarness: "claude",
      format: "JSON",
      paths: {
        workspace: ".mcp.json + .claude/skills/*",
        global: "~/.claude.json + ~/.claude/skills/*",
      },
      configFile: {
        workspace: ".mcp.json",
        global: "~/.claude.json",
      },
      reloadHint: "Run /mcp inside Claude Code to verify both fiverr and gigcraft-for-fiverr are connected.",
      config: STANDARD_JSON_CONFIG,
    },
    antigravity: {
      name: "Antigravity",
      cliHarness: "antigravity",
      format: "JSON",
      paths: {
        workspace: "mcp_config.json + .agents/skills/*",
        global: "~/.gemini/config/mcp_config.json + ~/.agents/skills/*",
      },
      configFile: {
        workspace: "mcp_config.json",
        global: "~/.gemini/config/mcp_config.json",
      },
      reloadHint: "Open Additional Options (...) > MCP Servers and refresh to load both servers.",
      config: ANTIGRAVITY_JSON_CONFIG,
    },
    copilot: {
      name: "GitHub Copilot",
      cliHarness: "copilot",
      format: "JSON",
      paths: {
        workspace: ".mcp.json + .agents/skills/*",
        global: "~/.copilot/mcp-config.json + ~/.agents/skills/*",
      },
      configFile: {
        workspace: ".mcp.json",
        global: "~/.copilot/mcp-config.json",
      },
      reloadHint: "In VS Code, run MCP: List Servers from the Command Palette (or restart Copilot CLI).",
      config: STANDARD_JSON_CONFIG,
    },
    codex: {
      name: "OpenAI Codex CLI",
      cliHarness: "codex",
      format: "TOML",
      paths: {
        workspace: ".codex/config.toml + .agents/skills/*",
        global: "~/.codex/config.toml + ~/.agents/skills/*",
      },
      configFile: {
        workspace: ".codex/config.toml",
        global: "~/.codex/config.toml",
      },
      reloadHint: "Start a fresh codex session so Codex reloads config.toml and .agents/skills/.",
      config: CODEX_TOML_CONFIG,
    },
    "claude-desktop": {
      name: "Claude Desktop",
      cliHarness: null,
      format: "JSON",
      paths: {
        workspace: "Settings > Connectors (fiverr) + claude_desktop_config.json",
        global: "Settings > Connectors (fiverr) + claude_desktop_config.json",
      },
      configFile: {
        workspace: "claude_desktop_config.json",
        global: "claude_desktop_config.json",
      },
      reloadHint:
        "Add https://mcp.fiverr.com/mcp in Settings > Connectors, save claude_desktop_config.json, and restart Claude Desktop.",
      config: CLAUDE_DESKTOP_JSON_CONFIG,
      customCli: [
        "# 1. Install the 3 portable Agent Skills locally (optional)",
        "npx skills add abulhasanlakhani/gigcraft-for-fiverr",
        "",
        "# 2. In Claude Desktop: add https://mcp.fiverr.com/mcp under Settings > Connectors,",
        "#    then paste Step B below into your claude_desktop_config.json",
      ].join("\n"),
    },
    cursor: {
      name: "Cursor",
      cliHarness: null,
      format: "JSON",
      paths: {
        workspace: ".cursor/mcp.json + .agents/skills/*",
        global: "~/.cursor/mcp.json + ~/.agents/skills/*",
      },
      configFile: {
        workspace: ".cursor/mcp.json",
        global: "~/.cursor/mcp.json",
      },
      reloadHint: "Open Cursor Settings > MCP and click Refresh to verify both servers are green.",
      config: STANDARD_JSON_CONFIG,
      customCli: (scope) =>
        [
          "# 1. Install all 3 Agent Skills into your project",
          "npx skills add abulhasanlakhani/gigcraft-for-fiverr",
          "",
          `# 2. Save Step B below to ${scope === "workspace" ? ".cursor/mcp.json" : "~/.cursor/mcp.json"}`,
        ].join("\n"),
    },
  };

  const PROMPTS = {
    buyer: [
      {
        label: "Source & Score Talent",
        text: "Find me 5 vetted Next.js + Stripe developers on Fiverr under $600 who can deliver within 7 days and speak English. Check their recent reviews for red flags, score them deterministically with quality weighted highest, save the top 3 to a shortlist called stripe-checkout-v1, and export a Markdown comparison table.",
      },
      {
        label: "Repo / Spec \u2192 Fiverr Brief",
        text: "Inspect this repository and write a clear Fiverr project brief to hire a UI/UX designer to redesign our landing page in Figma. Include deliverables, out-of-scope boundaries, acceptance criteria, a 2-milestone breakdown for a USD 400-700 budget, and 4 screening questions — then ask if I want to search talent or hand it off to Mira.",
      },
    ],
    seller: [
      {
        label: "Audit Top-5 AI Visibility",
        text: 'Audit my Fiverr profile @your_username for the buyer query "Next.js Core Web Vitals optimization for SaaS". Show whether I appear in the top 5 AI search results, benchmark my Basic/Standard/Premium prices against the top ranked competitors, save an audit snapshot, and suggest the top 3 improvements for my own gig structure.',
      },
      {
        label: "Diff Rank & Price Progress",
        text: 'Re-run my Fiverr AI-discoverability audit for @your_username on "Next.js Core Web Vitals optimization for SaaS", save a new snapshot, diff it against my previous baseline snapshot, and export my full audit history as a Markdown table.',
      },
    ],
  };

  const state = {
    role: "buyer",
    scope: "workspace",
    client: "claude",
    preset: 0,
  };

  function buildCliCommands(spec, scope) {
    if (typeof spec.customCli === "function") {
      return spec.customCli(scope);
    }
    if (typeof spec.customCli === "string") {
      return spec.customCli;
    }
    return [
      "# 1. Safe dry-run preview (touches no files)",
      `npx -y gigcraft-for-fiverr setup --harness ${spec.cliHarness} --scope ${scope} --with-skills --dry-run`,
      "",
      "# 2. Apply MCP servers + all 3 bundled Agent Skills",
      `npx -y gigcraft-for-fiverr setup --harness ${spec.cliHarness} --scope ${scope} --with-skills`,
    ].join("\n");
  }

  function renderBuilder() {
    const spec = CLIENT_SPECS[state.client] || CLIENT_SPECS.claude;
    const scopeLabel = state.scope === "workspace" ? "Workspace" : "Global";

    const pathsEl = document.getElementById("builder-paths");
    const reloadEl = document.getElementById("builder-reload");
    const cliLabelEl = document.getElementById("builder-cli-label");
    const cliCodeEl = document.querySelector("#cmd-setup code") || document.getElementById("cmd-setup");
    const cfgLabelEl = document.getElementById("builder-config-label");
    const cfgCodeEl =
      document.querySelector("#builder-config-output code") ||
      document.getElementById("builder-config-output");
    const promptEl = document.getElementById("builder-prompt-output");
    const presetBtn0 = document.getElementById("preset-btn-0");
    const presetBtn1 = document.getElementById("preset-btn-1");

    if (pathsEl) pathsEl.textContent = spec.paths[state.scope];
    if (reloadEl) {
      reloadEl.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = "After setup: ";
      reloadEl.appendChild(strong);
      reloadEl.appendChild(document.createTextNode(spec.reloadHint));
    }

    if (cliLabelEl) {
      cliLabelEl.textContent = spec.cliHarness
        ? `Step A \u2014 One-Command Installer (${spec.name} \u00b7 ${scopeLabel})`
        : `Step A \u2014 Setup Commands (${spec.name})`;
    }
    if (cliCodeEl) cliCodeEl.textContent = buildCliCommands(spec, state.scope);

    if (cfgLabelEl) {
      cfgLabelEl.textContent = `Step B \u2014 Manual MCP Config Fallback (${spec.configFile[state.scope]} \u00b7 ${spec.format})`;
    }
    if (cfgCodeEl) cfgCodeEl.textContent = spec.config;

    const rolePrompts = PROMPTS[state.role] || PROMPTS.buyer;
    if (presetBtn0 && rolePrompts[0]) presetBtn0.textContent = rolePrompts[0].label;
    if (presetBtn1 && rolePrompts[1]) presetBtn1.textContent = rolePrompts[1].label;

    const activePrompt = rolePrompts[state.preset] || rolePrompts[0];
    if (promptEl && activePrompt) promptEl.textContent = activePrompt.text;

    const groups = document.querySelectorAll("[data-builder-group]");
    for (const group of groups) {
      const groupName = group.getAttribute("data-builder-group");
      if (!groupName) continue;
      const currentVal = String(state[groupName]);
      const btns = group.querySelectorAll("[data-builder-value]");
      for (const btn of btns) {
        const active = btn.getAttribute("data-builder-value") === currentVal;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      }
    }
  }

  function initBuilder() {
    const groups = document.querySelectorAll("[data-builder-group]");
    for (const group of groups) {
      const groupName = group.getAttribute("data-builder-group");
      if (!groupName) continue;

      const btns = Array.from(group.querySelectorAll("[data-builder-value]"));
      for (const btn of btns) {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-builder-value");
          if (val === null) return;
          if (groupName === "preset") {
            state.preset = Number(val) || 0;
          } else {
            state[groupName] = val;
            if (groupName === "role") {
              state.preset = 0;
            }
          }
          renderBuilder();
        });

        btn.addEventListener("keydown", (event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          const idx = btns.indexOf(btn);
          const nextIdx =
            event.key === "ArrowRight"
              ? (idx + 1) % btns.length
              : (idx - 1 + btns.length) % btns.length;
          const nextBtn = btns[nextIdx];
          if (nextBtn) {
            nextBtn.focus();
            nextBtn.click();
          }
        });
      }
    }

    renderBuilder();
  }

  function initCopyButtons() {
    const buttons = document.querySelectorAll("[data-copy-target]");
    for (const button of buttons) {
      button.addEventListener("click", async () => {
        const targetId = button.getAttribute("data-copy-target");
        if (!targetId) return;
        const target = document.getElementById(targetId);
        if (!target) return;

        const text = (target.textContent || "").trim();
        if (!text) return;

        const originalLabel =
          button.getAttribute("data-default-label") || button.textContent || "Copy";
        if (!button.hasAttribute("data-default-label")) {
          button.setAttribute("data-default-label", originalLabel);
        }

        try {
          await navigator.clipboard.writeText(text);
          button.textContent = "Copied!";
          button.classList.add("is-copied");
        } catch {
          button.textContent = "Select & copy";
        }

        window.setTimeout(() => {
          button.textContent = originalLabel;
          button.classList.remove("is-copied");
        }, 1800);
      });
    }
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggleBtn || !nav) return;

    const labelEl = toggleBtn.querySelector(".nav-toggle-text");

    function setNavOpen(open) {
      nav.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (labelEl) {
        labelEl.textContent = open ? "Close" : "Menu";
      }
    }

    toggleBtn.addEventListener("click", () => {
      const nextOpen = toggleBtn.getAttribute("aria-expanded") !== "true";
      setNavOpen(nextOpen);
    });

    for (const link of nav.querySelectorAll("a")) {
      link.addEventListener("click", () => {
        setNavOpen(false);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
        setNavOpen(false);
        toggleBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (toggleBtn.getAttribute("aria-expanded") !== "true") return;
      const header = toggleBtn.closest(".site-header");
      if (header && event.target instanceof Node && !header.contains(event.target)) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && toggleBtn.getAttribute("aria-expanded") === "true") {
        setNavOpen(false);
      }
    });
  }

  initMobileNav();
  initBuilder();
  initCopyButtons();
})();
