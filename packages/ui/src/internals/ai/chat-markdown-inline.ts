/**
 * Inline half of the chat markdown renderer: escapes, code spans, math, links, images, emphasis.
 *
 * One forward scan that writes escaped text and the tags built here. Every lookup is either
 * precomputed or cached, so the time grows in line with the length, also on hostile input.
 */
import { msg, str } from "../utils/localize.js";

/** How the renderer treats math and images. */
export type ChatMarkdownOptions = {
  /**
   * Renders TeX to trusted HTML (for example with KaTeX). When set, inline `$…$` is math too;
   * without it, `$$…$$` and `\[…\]` blocks and `\(…\)` show as code, and `$` stays a dollar sign.
   */
  renderMath?: (tex: string, display: boolean) => string;
  /** Load remote images straight away; otherwise each shows a "Show image" button first. */
  loadImages?: boolean;
  /** Image addresses the reader already chose to load. */
  loadedImages?: ReadonlySet<string>;
};

/** Where the text sits: how a newline renders, and whether links are allowed. */
type InlineContext = {
  newline: string;
  /** Inside a link: nested links are dropped and "Show image" buttons are collected here. */
  linkButtons?: string[];
};

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Allow only bare http(s) URLs safe for href / src attributes (rejects quotes / control chars). */
function safeHttpUrl(raw: string): string | null {
  const url = raw.trim();
  if (!/^https?:\/\//i.test(url)) return null;
  // eslint-disable-next-line no-control-regex -- reject URLs containing C0/DEL control characters
  if (/[\u0000-\u001f\u007f"'<>\\]/.test(url)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const PUNCT = /[!-/:-@[-`{-~]/;
const PLAIN_RUN = /[^\\`$![\]*_~\n]+/y;
const WORD = /[\p{L}\p{N}_]/u;
/** Brackets nested deeper than this in an address are not a link (keeps the scan bounded). */
const MAX_PARENS = 32;

/** `indexOf` for positions that only move forward; remembers the last hit, so repeats are free. */
function finder(text: string, needle: string): (from: number) => number {
  let hit = -2;
  return (from) => {
    if (hit !== -1 && hit < from) hit = text.indexOf(needle, from);
    return hit;
  };
}

function runLength(text: string, at: number): number {
  let end = at + 1;
  while (text[end] === text[at]) end++;
  return end - at;
}

/** Maps the start of each code span to the start of its closing backticks. */
function codeSpans(text: string): Map<number, number> {
  const spans = new Map<number, number>();
  const nextOfLength = new Map<number, number>();
  const runs = [...text.matchAll(/`+/g)];
  for (let i = runs.length - 1; i >= 0; i--) {
    const { index, 0: ticks } = runs[i]!;
    const close = nextOfLength.get(ticks.length);
    if (close !== undefined) spans.set(index, close);
    nextOfLength.set(ticks.length, index);
  }
  return spans;
}

function codeSpanText(text: string, open: number, close: number): string {
  const code = text.slice(open + runLength(text, open), close).replace(/\n/g, " ");
  return code.startsWith(" ") && code.endsWith(" ") && code.trim() ? code.slice(1, -1) : code;
}

/** Maps each `[` to its matching `]`, skipping escapes and code spans. */
function bracketPairs(text: string, spans: Map<number, number>): Map<number, number> {
  const pairs = new Map<number, number>();
  const open: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\") i++;
    else if (ch === "`") {
      const close = spans.get(i);
      const run = runLength(text, i);
      i = (close ?? i) + run - 1;
    } else if (ch === "[") open.push(i);
    else if (ch === "]" && open.length) pairs.set(open.pop()!, i);
  }
  return pairs;
}

type Target = { url: string; title: string; end: number };

/** Reads `(address "title")` at `at`; brackets in the address must balance. */
function linkTarget(text: string, at: number): Target | null {
  if (text[at] !== "(") return null;
  let i = at + 1;
  while (text[i] === " ") i++;
  const start = i;
  let depth = 0;
  for (; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === "\\") i++;
    else if (/\s/.test(ch)) break;
    else if (ch === "(") {
      if (++depth > MAX_PARENS) return null;
    } else if (ch === ")" && --depth < 0) break;
  }
  if (i === start || i >= text.length) return null;
  const url = text.slice(start, i).replace(/\\([!-/:-@[-`{-~])/g, "$1");
  const gap = i;
  while (/\s/.test(text[i] ?? "")) i++;
  let title = "";
  const quote = text[i];
  if (i > gap && (quote === '"' || quote === "'")) {
    const from = ++i;
    while (i < text.length && text[i] !== quote) i += text[i] === "\\" ? 2 : 1;
    title = text.slice(from, i).replace(/\\([!-/:-@[-`{-~])/g, "$1");
    i++;
    while (/\s/.test(text[i] ?? "")) i++;
  }
  return text[i] === ")" ? { url, title, end: i + 1 } : null;
}

type Finders = Record<"tick" | "dollars" | "bracket" | "paren", (from: number) => number>;

function finders(text: string): Finders {
  return {
    tick: finder(text, "`"),
    dollars: finder(text, "$$"),
    bracket: finder(text, "\\]"),
    paren: finder(text, "\\)"),
  };
}

/** Reads math opened by the two characters at `at`; a backtick inside means it is not math. */
function mathAt(
  text: string,
  at: number,
  find: Finders,
): { tex: string; display: boolean; end: number } | null {
  const mark = text.slice(at, at + 2);
  const next = { $$: find.dollars, "\\[": find.bracket, "\\(": find.paren }[mark];
  if (!next) return null;
  const from = at + 2;
  const close = next(from);
  if (close < 0) return null;
  const tick = find.tick(from);
  if (tick >= 0 && tick < close) return null;
  /* "$$5 and $$6" is money, not math. */
  if (mark === "$$") {
    if (/\w/.test(text[close + 2] ?? "")) return null;
    if (/\S/.test(text[from] ?? "") && /[ \t]/.test(text[close - 1]!)) return null;
  }
  const tex = text.slice(from, close).trim();
  return tex ? { tex, display: mark !== "\\(", end: close + 2 } : null;
}

export function renderMath(tex: string, display: boolean, options: ChatMarkdownOptions): string {
  if (options.renderMath) {
    return `<span part="${display ? "math-block" : "math"}">${options.renderMath(tex, display)}</span>`;
  }
  return display
    ? `<pre part="math-block" class="vu-md-math"><code>${escapeHtml(tex)}</code></pre>`
    : `<code part="math">${escapeHtml(tex)}</code>`;
}

/** Splits a paragraph around the display math in it, which renders as its own block. */
export function splitDisplayMath(text: string): (string | { tex: string })[] {
  if (!text.includes("$$") && !text.includes("\\[")) return [text];
  const out: (string | { tex: string })[] = [];
  const spans = codeSpans(text);
  const find = finders(text);
  let from = 0;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "`") {
      i = (spans.get(i) ?? i) + runLength(text, i);
      continue;
    }
    const math = ch === "$" || ch === "\\" ? mathAt(text, i, find) : null;
    if (math?.display) {
      out.push(text.slice(from, i), { tex: math.tex });
      from = i = math.end;
    } else i += ch === "\\" || text.startsWith("$$", i) ? 2 : 1;
  }
  out.push(text.slice(from));
  return out;
}

function renderImage(
  alt: string,
  src: string,
  options: ChatMarkdownOptions,
  context: InlineContext,
): string {
  if (options.loadImages || options.loadedImages?.has(src)) {
    return `<img part="image" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" referrerpolicy="no-referrer" />`;
  }
  /* A remote image can reveal that the reply was read; nothing is fetched until asked. */
  const host = new URL(src).hostname;
  const label = alt.trim()
    ? msg(str`Show Image: ${alt.trim()}`, {
        desc: "Load a remote image in a chat reply (alt text).",
      })
    : msg("Show Image", { desc: "Load a remote image in a chat reply." });
  const button = `<button type="button" part="image-load" data-src="${escapeHtml(src)}">${escapeHtml(label)}<span class="host">${escapeHtml(host)}</span></button>`;
  if (!context.linkButtons) return button;
  /* A button inside a link is invalid and would open the link; the link keeps the alt text. */
  context.linkButtons.push(button);
  return escapeHtml(alt);
}

/** The words of inline markdown without its marks, for use in an attribute. */
function plainText(text: string): string {
  const spans = codeSpans(text);
  const pairs = bracketPairs(text, spans);
  const skip = new Map<number, number>();
  let out = "";
  let i = 0;
  while (i < text.length) {
    const ch = text[i]!;
    if (ch === "\\" && PUNCT.test(text[i + 1] ?? "")) {
      out += text[i + 1];
      i += 2;
    } else if (ch === "`") {
      const close = spans.get(i);
      const run = runLength(text, i);
      out += close === undefined ? text.slice(i, i + run) : codeSpanText(text, i, close);
      i = (close ?? i) + run;
    } else if (skip.has(i)) i = skip.get(i)!;
    else {
      const open = ch === "!" && text[i + 1] === "[" ? i + 1 : i;
      const close = pairs.get(open);
      const target = close === undefined ? null : linkTarget(text, close + 1);
      if (target) {
        skip.set(close!, target.end);
        i = open + 1;
      } else {
        out += ch === "\n" ? " " : ch;
        i++;
      }
    }
  }
  return out.replace(/\*\*|~~/g, "").trim();
}

/** A run of `*`, `_` or `~~`; the characters `left` over stay as text. */
type Mark = { ch: string; left: number; closed: string; opened: string };

/** Marks waiting for a partner; the oldest are given up, which bounds both search and nesting. */
const MAX_OPEN_MARKS = 64;

/** How many characters of each mark pair up: 2 (strong / strike), 1 (em) or 0. */
function pairWidth(opener: Mark, closer: Mark): number {
  if (opener.ch !== closer.ch) return 0;
  if (opener.left >= 2 && closer.left >= 2) return 2;
  return opener.left % 2 && closer.left % 2 ? 1 : 0;
}

/** Pairs a closing mark with the nearest openers; openers it jumps over stay as text. */
function closeMark(open: Mark[], mark: Mark): void {
  while (mark.left > 0) {
    let i = open.length - 1;
    while (i >= 0 && !pairWidth(open[i]!, mark)) i--;
    if (i < 0) return;
    const opener = open[i]!;
    const width = pairWidth(opener, mark);
    const tag = mark.ch === "~" ? "del" : width === 2 ? "strong" : "em";
    opener.left -= width;
    mark.left -= width;
    opener.opened = `<${tag}>${opener.opened}`;
    mark.closed += `</${tag}>`;
    open.length = opener.left ? i + 1 : i;
  }
}

/** Whether a run of marks may open and close, from the characters around it. */
function markRole(text: string, at: number, run: number): { opens: boolean; closes: boolean } {
  const ch = text[at];
  const before = text[at - 1] ?? " ";
  const after = text[at + run] ?? " ";
  const word = ch === "_" ? WORD : /\w/;
  /* `a*b*c` and snake__case__names stay as typed; `**` may sit inside a word (needed for CJK). */
  const loose = ch !== "_" && run > 1;
  return {
    opens: /\S/.test(after) && (loose || !word.test(before)),
    closes: /\S/.test(before) && (loose || !word.test(after)),
  };
}

/** Renders inline markdown to safe HTML. */
export function renderInline(
  text: string,
  options: ChatMarkdownOptions,
  context: InlineContext = { newline: "<br />" },
): string {
  const out: (string | Mark)[] = [];
  const spans = codeSpans(text);
  const pairs = bracketPairs(text, spans);
  const find = finders(text);
  const open: Mark[] = [];
  /** Ends of link targets whose label is shown as plain text (nested or unsafe links). */
  const skip = new Map<number, number>();
  let i = 0;
  while (i < text.length) {
    PLAIN_RUN.lastIndex = i;
    const plain = PLAIN_RUN.exec(text);
    if (plain) {
      out.push(escapeHtml(plain[0]));
      i += plain[0].length;
      continue;
    }
    const ch = text[i]!;
    const next = text[i + 1] ?? "";
    if (ch === "\n") {
      out.push(context.newline);
      i++;
      continue;
    }
    if (ch === "`") {
      const run = runLength(text, i);
      const close = spans.get(i);
      out.push(
        close === undefined
          ? text.slice(i, i + run)
          : `<code part="code">${escapeHtml(codeSpanText(text, i, close))}</code>`,
      );
      i = (close ?? i) + run;
      continue;
    }
    if (ch === "\\" || (ch === "$" && next === "$")) {
      const math = mathAt(text, i, find);
      if (math) {
        out.push(renderMath(math.tex, false, options));
        i = math.end;
      } else if (ch === "$") {
        out.push("$$");
        i += 2;
      } else {
        const escaped = PUNCT.test(next);
        out.push(escaped ? escapeHtml(next) : next === "\n" ? "" : ch);
        i += escaped ? 2 : 1;
      }
      continue;
    }
    if (ch === "$") {
      const close = options.renderMath ? text.indexOf("$", i + 1) : -1;
      const tex = close < 0 ? "" : text.slice(i + 1, close);
      if (
        /^\S(?:[^\n`]*\S)?$/.test(tex) &&
        !/\w/.test(text[i - 1] ?? "") &&
        !/[\w$]/.test(text[close + 1] ?? "")
      ) {
        out.push(renderMath(tex, false, options));
        i = close + 1;
      } else {
        out.push(ch);
        i++;
      }
      continue;
    }
    if (skip.has(i)) {
      i = skip.get(i)!;
      continue;
    }
    if (ch === "[" || (ch === "!" && next === "[")) {
      const bracket = ch === "[" ? i : i + 1;
      const close = pairs.get(bracket);
      const target = close === undefined ? null : linkTarget(text, close + 1);
      if (target && (ch === "!" || close! > bracket + 1)) {
        const label = text.slice(bracket + 1, close);
        const url = safeHttpUrl(target.url);
        if (ch === "!") {
          const alt = plainText(label);
          out.push(url ? renderImage(alt, url, options, context) : escapeHtml(alt));
          i = target.end;
        } else if (!url || context.linkButtons) {
          skip.set(close!, target.end);
          i = bracket + 1;
        } else {
          out.push(renderLink(label, url, target.title, options, context));
          i = target.end;
        }
        continue;
      }
    }
    if (ch !== "*" && ch !== "_" && ch !== "~") {
      out.push(ch);
      i++;
      continue;
    }
    const run = runLength(text, i);
    if (ch === "~" ? run === 2 : run <= 3) {
      const mark: Mark = { ch, left: run, closed: "", opened: "" };
      const role = markRole(text, i, run);
      if (role.closes) closeMark(open, mark);
      if (role.opens && mark.left && open.push(mark) > MAX_OPEN_MARKS) open.shift();
      out.push(mark);
    } else out.push(text.slice(i, i + run));
    i += run;
  }
  return out
    .map((part) =>
      typeof part === "string" ? part : part.closed + part.ch.repeat(part.left) + part.opened,
    )
    .join("");
}

function renderLink(
  label: string,
  url: string,
  title: string,
  options: ChatMarkdownOptions,
  context: InlineContext,
): string {
  const linkButtons: string[] = [];
  const inner =
    renderInline(label, options, { newline: context.newline, linkButtons }) ||
    escapeHtml(new URL(url).hostname);
  const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
  const link = `<a part="a" href="${escapeHtml(url)}"${titleAttr} rel="noopener noreferrer" target="_blank">${inner}</a>`;
  return [link, ...linkButtons].join(" ");
}

/** Splits a table row at its pipes, leaving `\|` and pipes in code spans inside the cell. */
export function splitRow(line: string): string[] {
  const row = line.trim();
  const spans = codeSpans(row);
  const cells: string[] = [];
  let cell = "";
  let i = row.startsWith("|") ? 1 : 0;
  while (i < row.length) {
    const ch = row[i]!;
    if (ch === "\\" && i + 1 < row.length) {
      cell += row[i + 1] === "|" ? "|" : row.slice(i, i + 2);
      i += 2;
    } else if (ch === "`") {
      const end = (spans.get(i) ?? i) + runLength(row, i);
      cell += row.slice(i, end).replace(/\\\|/g, "|");
      i = end;
    } else {
      if (ch === "|") {
        cells.push(cell.trim());
        cell = "";
      } else cell += ch;
      i++;
    }
  }
  if (cell.trim() || !row.endsWith("|") || !cells.length) cells.push(cell.trim());
  return cells;
}
