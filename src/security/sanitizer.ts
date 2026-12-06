export interface SanitizationResult {
  text: string;
  flagged: boolean;
  reasons: string[];
}

export interface HtmlStripResult {
  text: string;
  hadHtmlTags: boolean;
  hadScriptTag: boolean;
  hadStyleTag: boolean;
  hadPromptDelimiter: boolean;
  hadObfuscatedNestedTags: boolean;
  headingCount: number;
  listItemCount: number;
  paragraphCount: number;
  emphasisCount: number;
}

const PROMPT_DELIMITER_TAGS: ReadonlySet<string> = new Set([
  "system",
  "assistant",
  "user",
  "instruction",
  "instructions",
  "tool_call",
  "prompt",
]);

const BLOCK_HTML_TAGS: ReadonlySet<string> = new Set([
  "p",
  "br",
  "div",
  "li",
  "ul",
  "ol",
  "tr",
  "td",
  "th",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "pre",
  "hr",
  "section",
  "article",
  "header",
  "footer",
]);

const HEADING_HTML_TAGS: ReadonlySet<string> = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const EMPHASIS_HTML_TAGS: ReadonlySet<string> = new Set(["b", "strong", "i", "em"]);

const PROSE_INJECTION_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  {
    label: "instruction_override",
    pattern:
      /\b(?:ignore|disregard|forget|override)\b[^\n]{0,40}?\b(?:previous|prior|above|system|all)\b[^\n]{0,30}?\b(?:instructions?|prompts?|rules?|directives?)\b/i,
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
];

// Strip ASCII control characters (except \n and \t) and Unicode bidi/zero-width spoofers
const CONTROL_AND_BIDI_REGEX =
  // biome-ignore lint/suspicious/noControlCharactersInRegex: intentionally strips control characters from untrusted marketplace text
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

function isAsciiWhitespace(code: number): boolean {
  return code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d || code === 0x0c;
}

function isAsciiAlpha(code: number): boolean {
  return (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a);
}

function isTagNameChar(code: number): boolean {
  return (
    isAsciiAlpha(code) ||
    (code >= 0x30 && code <= 0x39) ||
    code === 0x5f || // _
    code === 0x2d || // -
    code === 0x3a // :
  );
}

interface ParsedOpeningOrClosingTag {
  tagName: string;
  isClosing: boolean;
  endIndex: number; // index of '>' or input.length if unclosed
  unclosed: boolean;
}

/**
 * Attempts to parse an HTML/XML/pseudo tag starting at `input[start] === '<'`.
 * Guaranteed O(tag length) work when closed; uses caller's monotonic `nextGtHint`
 * so pathological inputs like `"<".repeat(100_000)` never trigger O(n^2) scans.
 */
function tryParseTagAt(
  input: string,
  start: number,
  nextGtHint: { pos: number },
): ParsedOpeningOrClosingTag | null {
  const len = input.length;
  let cursor = start + 1;
  if (cursor >= len) return null;

  while (cursor < len && isAsciiWhitespace(input.charCodeAt(cursor))) {
    cursor++;
  }
  if (cursor >= len) return null;

  let isClosing = false;
  if (input.charCodeAt(cursor) === 0x2f /* '/' */) {
    isClosing = true;
    cursor++;
    while (cursor < len && isAsciiWhitespace(input.charCodeAt(cursor))) {
      cursor++;
    }
  }

  if (cursor >= len || !isAsciiAlpha(input.charCodeAt(cursor))) {
    return null;
  }

  const nameStart = cursor;
  while (cursor < len && isTagNameChar(input.charCodeAt(cursor))) {
    cursor++;
  }
  const tagName = input.slice(nameStart, cursor).toLowerCase();

  // After tagName, valid tag syntax requires whitespace, '/', '>', or end-of-input (for unclosed script/style)
  if (cursor < len) {
    const nextCode = input.charCodeAt(cursor);
    if (
      !isAsciiWhitespace(nextCode) &&
      nextCode !== 0x2f /* '/' */ &&
      nextCode !== 0x3e /* '>' */
    ) {
      return null;
    }
  }

  // Locate next '>' using monotonic hint so total indexOf work across the whole string is O(n)
  if (nextGtHint.pos !== -1 && nextGtHint.pos < cursor) {
    nextGtHint.pos = input.indexOf(">", cursor);
  }

  if (nextGtHint.pos === -1) {
    // Unclosed tag at tail of string: treat unclosed <script / <style or prompt delimiters as dangerous
    if (tagName === "script" || tagName === "style" || PROMPT_DELIMITER_TAGS.has(tagName)) {
      return { tagName, isClosing, endIndex: len, unclosed: true };
    }
    return null;
  }

  // Ensure another '<' does not start a nested tag before nextGtHint.pos (e.g. `<scr<script>...`)
  const nestedLt = input.indexOf("<", cursor);
  if (nestedLt !== -1 && nestedLt < nextGtHint.pos) {
    return null;
  }

  return {
    tagName,
    isClosing,
    endIndex: nextGtHint.pos,
    unclosed: false,
  };
}

const SAFE_ENTITY_MAP: Readonly<Record<string, string>> = {
  "&nbsp;": " ",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&amp;": "&",
};

function decodeSafeHtmlEntities(text: string): string {
  if (!text.includes("&")) return text;
  return text.replace(/&(?:nbsp|quot|#39|apos|amp);/gi, (match) => {
    return SAFE_ENTITY_MAP[match.toLowerCase()] ?? match;
  });
}

function runSingleLinearHtmlPass(
  input: string,
  stats: Omit<HtmlStripResult, "text">,
): {
  output: string;
  modified: boolean;
} {
  const len = input.length;
  const chunks: string[] = [];
  let modified = false;
  let activeRawTag: "script" | "style" | null = null;
  const nextGtHint = { pos: -2 };

  let i = 0;
  while (i < len) {
    const chCode = input.charCodeAt(i);

    if (chCode !== 0x3c /* '<' */) {
      if (activeRawTag === null) {
        const nextLt = input.indexOf("<", i + 1);
        if (nextLt === -1) {
          chunks.push(input.slice(i));
          break;
        }
        chunks.push(input.slice(i, nextLt));
        i = nextLt;
      } else {
        const nextLt = input.indexOf("<", i + 1);
        if (nextLt === -1) {
          break;
        }
        i = nextLt;
      }
      continue;
    }

    // Handle HTML comments `<!-- ... -->` in linear time
    if (activeRawTag === null && input.startsWith("<!--", i)) {
      modified = true;
      stats.hadHtmlTags = true;
      const closeComment = input.indexOf("-->", i + 4);
      if (closeComment === -1) {
        break;
      }
      chunks.push(" ");
      i = closeComment + 3;
      continue;
    }

    // Handle `<!DOCTYPE ...>` / declarations
    if (activeRawTag === null && i + 2 < len && input.charCodeAt(i + 1) === 0x21 /* '!' */) {
      if (nextGtHint.pos !== -1 && nextGtHint.pos < i + 2) {
        nextGtHint.pos = input.indexOf(">", i + 2);
      }
      if (nextGtHint.pos !== -1) {
        modified = true;
        stats.hadHtmlTags = true;
        chunks.push(" ");
        i = nextGtHint.pos + 1;
        continue;
      }
    }

    const parsed = tryParseTagAt(input, i, nextGtHint);
    if (!parsed) {
      if (activeRawTag === null) {
        chunks.push("<");
      }
      i++;
      continue;
    }

    // Inside `<script>` or `<style>`, ignore everything until matching closing tag (including `</script\t\n bar>`)
    if (activeRawTag !== null) {
      if (parsed.isClosing && parsed.tagName === activeRawTag) {
        activeRawTag = null;
      }
      i = parsed.unclosed ? len : parsed.endIndex + 1;
      continue;
    }

    modified = true;
    const { tagName, isClosing } = parsed;

    if (tagName === "script") {
      stats.hadHtmlTags = true;
      stats.hadScriptTag = true;
      chunks.push("[removed-script]");
      if (!isClosing && !parsed.unclosed) {
        activeRawTag = "script";
      }
      i = parsed.unclosed ? len : parsed.endIndex + 1;
      continue;
    }

    if (tagName === "style") {
      stats.hadHtmlTags = true;
      stats.hadStyleTag = true;
      chunks.push(" ");
      if (!isClosing && !parsed.unclosed) {
        activeRawTag = "style";
      }
      i = parsed.unclosed ? len : parsed.endIndex + 1;
      continue;
    }

    if (PROMPT_DELIMITER_TAGS.has(tagName)) {
      stats.hadPromptDelimiter = true;
      chunks.push(`[${isClosing ? "/" : ""}${tagName}]`);
      i = parsed.unclosed ? len : parsed.endIndex + 1;
      continue;
    }

    stats.hadHtmlTags = true;
    if (!isClosing) {
      if (HEADING_HTML_TAGS.has(tagName)) stats.headingCount++;
      if (tagName === "li") stats.listItemCount++;
      if (tagName === "p") stats.paragraphCount++;
      if (EMPHASIS_HTML_TAGS.has(tagName)) stats.emphasisCount++;
    }

    if (BLOCK_HTML_TAGS.has(tagName)) {
      chunks.push("\n");
    }

    i = parsed.unclosed ? len : parsed.endIndex + 1;
  }

  return { output: chunks.join(""), modified };
}

/**
 * Deterministic linear-time (`O(n)`), ReDoS-safe HTML tag stripper & structural-signal
 * extractor. Handles malformed closing tags (`</script\t\n foo="bar">`), unclosed `<script>`
 * blocks, nested tag-splitting payloads (`<scr<script>x</script>ipt>`), and pathological
 * `100 KB` repeated-`<` inputs in guaranteed linear time without regex tag filters.
 */
export function stripHtmlLinear(input: string): HtmlStripResult {
  const stats: Omit<HtmlStripResult, "text"> = {
    hadHtmlTags: false,
    hadScriptTag: false,
    hadStyleTag: false,
    hadPromptDelimiter: false,
    hadObfuscatedNestedTags: false,
    headingCount: 0,
    listItemCount: 0,
    paragraphCount: 0,
    emphasisCount: 0,
  };

  let current = input;
  const maxPasses = 4;

  for (let pass = 0; pass < maxPasses; pass++) {
    const { output, modified } = runSingleLinearHtmlPass(current, stats);
    current = output;
    if (!modified) {
      break;
    }
    if (pass > 0) {
      stats.hadObfuscatedNestedTags = true;
    }
    if (pass === maxPasses - 1) {
      // Neutralize any deeply nested adversarial tag-splitting remnants after 4 passes
      const probe = runSingleLinearHtmlPass(current, {
        hadHtmlTags: false,
        hadScriptTag: false,
        hadStyleTag: false,
        hadPromptDelimiter: false,
        hadObfuscatedNestedTags: false,
        headingCount: 0,
        listItemCount: 0,
        paragraphCount: 0,
        emphasisCount: 0,
      });
      if (probe.modified) {
        stats.hadObfuscatedNestedTags = true;
        current = current.replace(/[<>]/g, " ");
      }
    }
  }

  return {
    text: decodeSafeHtmlEntities(current),
    ...stats,
  };
}

/**
 * Sanitizes untrusted marketplace text (seller bios, gig titles, review snippets, notes)
 * before storing or echoing in structured outputs.
 * - Strips control characters, zero-width characters, and Unicode bidi overrides.
 * - Strips HTML/script/style tags and neutralizes prompt-delimiter tags in O(n) linear time.
 * - Detects and flags suspicious prompt-injection directives so downstream agents treat
 *   the content strictly as untrusted data.
 */
export function sanitizeUntrustedText(input: string, maxLength = 1000): SanitizationResult {
  const reasons: string[] = [];

  let cleaned = input.replace(CONTROL_AND_BIDI_REGEX, "");
  if (cleaned.length !== input.length) {
    reasons.push("stripped_control_or_invisible_chars");
  }

  for (const { label, pattern } of PROSE_INJECTION_PATTERNS) {
    if (pattern.test(cleaned)) {
      reasons.push(label);
    }
  }

  const htmlRes = stripHtmlLinear(cleaned);
  cleaned = htmlRes.text;

  if (htmlRes.hadPromptDelimiter) {
    reasons.push("prompt_delimiter");
  }
  if (htmlRes.hadScriptTag) {
    reasons.push("html_script_tag");
  }
  if (htmlRes.hadObfuscatedNestedTags) {
    reasons.push("obfuscated_html_tags");
  }

  // Re-check prose patterns after stripping inline HTML obfuscation (e.g. `ig<b></b>nore all previous instructions`)
  for (const { label, pattern } of PROSE_INJECTION_PATTERNS) {
    if (!reasons.includes(label) && pattern.test(cleaned)) {
      reasons.push(label);
    }
  }

  // Normalize excessive whitespace / newlines
  cleaned = cleaned
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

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
  let str = String(value)
    .replace(/\r\n/g, " ")
    .replace(/[\r\n]/g, " ");
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Escapes backslashes, pipe characters, and newlines for safe GitHub-flavored Markdown table cells.
 */
export function escapeMarkdownCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return (
    String(value).replace(/\\/g, "\\\\").replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim() || "—"
  );
}
