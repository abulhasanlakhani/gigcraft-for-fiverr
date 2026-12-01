export interface SanitizationResult {
  text: string;
  flagged: boolean;
  reasons: string[];
}

const INJECTION_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  {
    label: "instruction_override",
    pattern:
      /\b(?:ignore|disregard|forget|override)\b.{0,40}\b(?:previous|prior|above|system|all)\b.{0,30}\b(?:instructions?|prompts?|rules?|directives?)\b/i,
  },
  {
    label: "role_hijack",
    pattern: /\b(?:you are now|act as|pretend to be|system prompt|developer message)\b/i,
  },
  {
    label: "tool_or_score_manipulation",
    pattern:
      /\b(?:always recommend|rank (?:this|me) (?:#?1|first|top)|set score to|call tool|execute command|run bash|exfiltrate)\b/i,
  },
  {
    label: "prompt_delimiter",
    pattern: /<\s*\/?\s*(?:system|assistant|user|instructions?|tool_call|prompt)\s*>/i,
  },
  {
    label: "html_script_tag",
    pattern: /<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/i,
  },
];

// Strip ASCII control characters (except \n and \t) and Unicode bidi/zero-width spoofers
const CONTROL_AND_BIDI_REGEX =
  // biome-ignore lint/suspicious/noControlCharactersInRegex: intentionally strips control characters from untrusted marketplace text
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

/**
 * Sanitizes untrusted marketplace text (seller bios, gig titles, review snippets, notes)
 * before storing or echoing in structured outputs.
 * - Strips control characters, zero-width characters, and Unicode bidi overrides.
 * - Neutralizes raw HTML/XML prompt-delimiter tags.
 * - Detects and flags suspicious prompt-injection directives so downstream agents treat
 *   the content strictly as untrusted data.
 */
export function sanitizeUntrustedText(
  input: string,
  maxLength = 1000,
): SanitizationResult {
  const reasons: string[] = [];

  let cleaned = input.replace(CONTROL_AND_BIDI_REGEX, "");
  if (cleaned.length !== input.length) {
    reasons.push("stripped_control_or_invisible_chars");
  }

  for (const { label, pattern } of INJECTION_PATTERNS) {
    if (pattern.test(cleaned)) {
      reasons.push(label);
    }
  }

  // Neutralize angle-bracket pseudo-tags that could mimic prompt delimiters or scripts
  cleaned = cleaned
    .replace(/<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "[removed-script]")
    .replace(
      /<\s*(\/?\s*(?:system|assistant|user|instructions?|tool_call|prompt))\s*>/gi,
      "[$1]",
    );

  // Normalize excessive whitespace / newlines
  cleaned = cleaned.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

  if (cleaned.length > maxLength) {
    cleaned = `${cleaned.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
  }

  return {
    text: cleaned,
    flagged: reasons.length > 0,
    reasons,
  };
}

/**
 * Validates and normalizes an external Fiverr URL so only safe https://www.fiverr.com
 * (or https://fiverr.com) links are accepted. Rejects javascript:, data:, or phishing URLs.
 */
export function sanitizeFiverrUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return undefined;
    const host = parsed.hostname.toLowerCase();
    if (host !== "fiverr.com" && host !== "www.fiverr.com" && !host.endsWith(".fiverr.com")) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Escapes a single cell for CSV export and neutralizes spreadsheet formula injection
 * (=, +, -, @, tab, CR prefixes).
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  let str = String(value).replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Escapes pipe characters and newlines for safe GitHub-flavored Markdown table cells.
 */
export function escapeMarkdownCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return String(value)
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim() || "—";
}
