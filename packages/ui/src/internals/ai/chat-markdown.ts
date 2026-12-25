/**
 * Stream-safe markdown for chat replies, without a dependency.
 *
 * Everything the model wrote is escaped first; only the tags built here reach the output. Covers
 * headings, paragraphs, bold / italic / strikethrough, inline code, fenced code (also while a fence
 * is still streaming), links, tables, nested bullet and numbered lists, task items, quotes, rules,
 * math (through a host renderer such as KaTeX) and remote images that load only when asked.
 *
 * `parseChatMarkdown` returns a tree of blocks, so a view can leave finished blocks alone while a
 * reply streams; `renderChatMarkdown` turns the same tree into one HTML string.
 */
import { msg } from "../utils/localize.js";
import {
  type ChatMarkdownOptions,
  escapeHtml,
  renderInline,
  renderMath,
  splitDisplayMath,
  splitRow,
} from "./chat-markdown-inline.js";

export type { ChatMarkdownOptions } from "./chat-markdown-inline.js";

/** One block; `html` is safe markup, `code` and `language` are raw text. */
export type ChatMarkdownBlock =
  | { type: "html"; html: string }
  | { type: "paragraph"; html: string }
  | { type: "code"; language: string; code: string }
  | { type: "quote"; blocks: ChatMarkdownBlock[] }
  | { type: "list"; ordered: boolean; start: number; items: ChatMarkdownItem[] };

/** One list item: `done` is null unless it is a task. */
export type ChatMarkdownItem = { done: boolean | null; blocks: ChatMarkdownBlock[] };

type Fence = { mark: string; indent: number; language: string };

const HEADING = /^ {0,3}(#{1,6})\s+(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const QUOTE = /^ {0,3}>/;
const LIST_ITEM = /^([ \t]*)([-*+]|\d{1,9}[.)])([ \t]+)(.*)$/;
const TASK = /^\[([ xX])\]\s+(.*)$/;
const FENCE_CLOSE = /^[ \t]*(`{3,}|~{3,})[ \t]*$/;
/** A fence opened after text on the same line, which some models write ("Run:```bash"). */
const LATE_FENCE = /^([^`]*)(```[\w+#.-]+)[ \t]*$/;
/** Quotes and lists nested deeper than this stay as text. */
const MAX_DEPTH = 20;

/** Width of the leading white space, with tab stops every 4 columns. */
function indentOf(line: string): number {
  let width = 0;
  for (const ch of line) {
    if (ch === " ") width++;
    else if (ch === "\t") width += 4 - (width % 4);
    else break;
  }
  return width;
}

/** Removes up to `width` columns of leading white space. */
function dedent(line: string, width: number): string {
  let i = 0;
  let col = 0;
  while (col < width && (line[i] === " " || line[i] === "\t")) {
    col += line[i] === "\t" ? 4 - (col % 4) : 1;
    i++;
  }
  return " ".repeat(Math.max(col - width, 0)) + line.slice(i);
}

function openFence(line: string): Fence | null {
  const m = /^[ \t]*(`{3,}|~{3,})(.*)$/.exec(line);
  if (!m || (m[1]!.startsWith("`") && m[2]!.includes("`"))) return null;
  const language = /^[\w+#.-]+/.exec(m[2]!.trim())?.[0] ?? "";
  return { mark: m[1]!, indent: indentOf(line), language };
}

/** The last code text on a line that closes `fence`, or null when the line does not close it. */
function closeFence(line: string, fence: Fence): string | null {
  const mark = FENCE_CLOSE.exec(line)?.[1];
  if (mark) return mark[0] === fence.mark[0] && mark.length >= fence.mark.length ? "" : null;
  /* Models sometimes put the closing fence straight after the last line of code. */
  const text = line.trimEnd();
  if (!text.endsWith(fence.mark)) return null;
  const code = text.slice(0, -fence.mark.length);
  return /[^\s`~]$/.test(code) && !code.includes(fence.mark[0]!) ? code : null;
}

function isTable(line: string, next: string | undefined): boolean {
  if (!next || !line.includes("|") || !next.includes("|") || !/^[\s|:-]+$/.test(next)) return false;
  return splitRow(next).every((cell) => /^:?-+:?$/.test(cell));
}

function renderTable(lines: string[], options: ChatMarkdownOptions): string {
  const head = splitRow(lines[0]!);
  const aligns = splitRow(lines[1]!).map((c) =>
    c.startsWith(":") && c.endsWith(":")
      ? "center"
      : c.endsWith(":")
        ? "end"
        : c.startsWith(":")
          ? "start"
          : "",
  );
  const cell = (tag: "th" | "td", text: string, i: number) =>
    `<${tag}${aligns[i] ? ` style="text-align:${aligns[i]}"` : ""}${tag === "th" ? ' scope="col"' : ""}>${renderInline(text, options)}</${tag}>`;
  const body = lines
    .slice(2)
    .map(
      (l) =>
        `<tr>${splitRow(l)
          .map((c, i) => cell("td", c, i))
          .join("")}</tr>`,
    )
    .join("");
  return `<div part="table-wrap"><table part="table"><thead><tr>${head.map((c, i) => cell("th", c, i)).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
}

class BlockParser {
  private i = 0;
  /** Next line holding each closing math mark, kept so repeated openers do not search again. */
  private mathEnd = new Map<string, number>();
  private lastFence = -2;

  constructor(
    private lines: string[],
    private options: ChatMarkdownOptions,
    private depth = 0,
    private inItem = false,
  ) {}

  parse(): ChatMarkdownBlock[] {
    const out: ChatMarkdownBlock[] = [];
    while (this.i < this.lines.length) {
      if (!this.lines[this.i]!.trim()) this.i++;
      else out.push(...(this.special() ?? this.paragraph()));
    }
    return out;
  }

  /** Parses the block starting at this line, or returns null when it is paragraph text. */
  private special(): ChatMarkdownBlock[] | null {
    const { lines, options } = this;
    const line = lines[this.i]!;
    /* A fence line without a newline after it may still be growing into inline code. */
    const fence = this.i + 1 < lines.length ? openFence(line) : null;
    if (fence) {
      this.i++;
      return [this.fence(fence)];
    }
    const late = this.i < this.lastFenceLine(line) ? LATE_FENCE.exec(line) : null;
    if (late) {
      this.i++;
      return [...this.text(late[1]!), this.fence({ ...openFence(late[2]!)!, indent: 0 })];
    }
    const heading = HEADING.exec(line);
    if (heading) {
      this.i++;
      const level = Math.min(heading[1]!.length, 4);
      const html = renderInline(heading[2]!, options);
      return [{ type: "html", html: `<h${level} part="h${level}">${html}</h${level}>` }];
    }
    if (RULE.test(line)) {
      this.i++;
      return [{ type: "html", html: '<hr part="hr" />' }];
    }
    if (isTable(line, lines[this.i + 1])) {
      const from = this.i;
      this.i += 2;
      while (lines[this.i]?.trim() && lines[this.i]!.includes("|")) this.i++;
      return [{ type: "html", html: renderTable(lines.slice(from, this.i), options) }];
    }
    const tex = this.math(line);
    if (tex) return [{ type: "html", html: renderMath(tex, true, options) }];
    if (this.depth >= MAX_DEPTH) return null;
    if (QUOTE.test(line)) {
      const quote: string[] = [];
      while (this.i < lines.length && QUOTE.test(lines[this.i]!))
        quote.push(lines[this.i++]!.replace(/^ {0,3}> ?/, ""));
      return [{ type: "quote", blocks: this.nested(quote) }];
    }
    return LIST_ITEM.test(line) ? [this.list()] : null;
  }

  private nested(lines: string[], inItem = false): ChatMarkdownBlock[] {
    return new BlockParser(lines, this.options, this.depth + 1, inItem).parse();
  }

  /** Index of the last line that is only a fence; looked up only for lines that hold one. */
  private lastFenceLine(line: string): number {
    if (!line.includes("```")) return -1;
    if (this.lastFence === -2) {
      this.lastFence = this.lines.length - 1;
      while (this.lastFence >= 0 && !FENCE_CLOSE.test(this.lines[this.lastFence]!))
        this.lastFence--;
    }
    return this.lastFence;
  }

  /** Code up to the closing fence, or to the end while the fence is still streaming in. */
  private fence(fence: Fence): ChatMarkdownBlock {
    const code: string[] = [];
    let closed = false;
    while (this.i < this.lines.length && !closed) {
      const line = this.lines[this.i++]!;
      const last = closeFence(line, fence);
      closed = last !== null;
      if (last !== "") code.push(dedent(last ?? line, fence.indent));
    }
    if (!closed && code.at(-1) === "") code.pop();
    return { type: "code", language: fence.language, code: code.join("\n") };
  }

  /** Display math that fills whole lines; math inside a paragraph is split out by `text`. */
  private math(line: string): string | null {
    const start = line.trimStart();
    const close = start.startsWith("$$") ? "$$" : start.startsWith("\\[") ? "\\]" : "";
    if (!close) return null;
    const first = start.slice(2);
    const end = first.includes(close) ? this.i : this.lineWith(close, this.i + 1);
    if (end < 0) return null;
    const last = (end === this.i ? first : this.lines[end]!).trimEnd();
    if (last.indexOf(close) !== last.length - 2) return null;
    const body = end === this.i ? [] : [first, ...this.lines.slice(this.i + 1, end)];
    const tex = [...body, last.slice(0, -2)].join("\n").trim();
    if (!tex) return null;
    this.i = end + 1;
    return tex;
  }

  private lineWith(mark: string, from: number): number {
    let at = this.mathEnd.get(mark) ?? 0;
    if (at < 0 || at >= from) return at;
    at = from;
    while (at < this.lines.length && !this.lines[at]!.includes(mark)) at++;
    if (at === this.lines.length) at = -1;
    this.mathEnd.set(mark, at);
    return at;
  }

  private list(): ChatMarkdownBlock {
    const { lines } = this;
    const first = LIST_ITEM.exec(lines[this.i]!)!;
    const ordered = /\d/.test(first[2]!);
    const items: ChatMarkdownItem[] = [];
    while (this.i < lines.length) {
      const m = LIST_ITEM.exec(lines[this.i]!);
      if (!m || /\d/.test(m[2]!) !== ordered || RULE.test(lines[this.i]!)) break;
      this.i++;
      items.push(this.item(m));
      let next = this.i;
      while (next < lines.length && !lines[next]!.trim()) next++;
      /* Blank lines between items keep one list; anything else after them ends it. */
      if (next > this.i && LIST_ITEM.test(lines[next] ?? "")) this.i = next;
    }
    return { type: "list", ordered, start: ordered ? parseInt(first[2]!, 10) : 1, items };
  }

  /** Collects the lines that belong to one item and parses them without its indentation. */
  private item(m: RegExpExecArray): ChatMarkdownItem {
    const { lines } = this;
    const outer = indentOf(m[1]!);
    const gap = m[3]!.length > 4 ? 1 : m[3]!.length;
    const inner = outer + m[2]!.length + gap;
    const task = TASK.exec(m[4]!);
    const body = [task ? task[2]! : m[4]!];
    let fence = openFence(body[0]!);
    while (this.i < lines.length) {
      let next = this.i;
      while (next < lines.length && !lines[next]!.trim()) next++;
      const line = lines[next];
      if (line === undefined) break;
      const indent = indentOf(line);
      /* Code in an open fence stays in the item, also when a line is less indented. */
      const inside = fence || indent >= outer + 2 || (indent > outer && LIST_ITEM.test(line));
      if (!inside) break;
      while (this.i < next) body.push(dedent(lines[this.i++]!, inner));
      const text = dedent(line, inner);
      body.push(text);
      this.i++;
      if (!fence) fence = openFence(text);
      else if (closeFence(text, fence) !== null) fence = null;
    }
    return { done: task ? task[1] !== " " : null, blocks: this.nested(body, true) };
  }

  private paragraph(): ChatMarkdownBlock[] {
    const { lines } = this;
    const from = this.i++;
    while (lines[this.i]?.trim()) {
      const at = this.i;
      const block = this.special();
      if (block) return [...this.text(lines.slice(from, at).join("\n")), ...block];
      this.i = at + 1;
    }
    return this.text(lines.slice(from, this.i).join("\n"));
  }

  private text(text: string): ChatMarkdownBlock[] {
    /* List items keep a wrapped line on one line; elsewhere a newline is a line break. */
    const newline = this.inItem ? " " : "<br />";
    return splitDisplayMath(text).flatMap((part): ChatMarkdownBlock[] => {
      if (typeof part !== "string")
        return [{ type: "html", html: renderMath(part.tex, true, this.options) }];
      const trimmed = part.trim();
      if (!trimmed) return [];
      return [{ type: "paragraph", html: renderInline(trimmed, this.options, { newline }) }];
    });
  }
}

/** Parses chat markdown into blocks; earlier blocks stay equal while text is added at the end. */
export function parseChatMarkdown(
  source: string,
  options: ChatMarkdownOptions = {},
): ChatMarkdownBlock[] {
  // eslint-disable-next-line no-control-regex -- NUL has no place in HTML text
  const text = (source ?? "").replace(/\r\n?/g, "\n").replace(/\u0000/g, "\ufffd");
  return new BlockParser(text.split("\n"), options).parse();
}

/** An item with several paragraphs keeps them apart; a single one needs no paragraph tag. */
export function isLooseItem(item: ChatMarkdownItem): boolean {
  return item.blocks.filter((b) => b.type === "paragraph").length > 1;
}

/** Accessible name of a task item's checkbox. */
export function taskLabel(done: boolean): string {
  return done
    ? msg("Done", { desc: "Agent plan status: done." })
    : msg("Not started", { desc: "Step status: not started yet." });
}

function blocksToHtml(blocks: ChatMarkdownBlock[], tight = false): string {
  return blocks.map((block) => blockToHtml(block, tight)).join("");
}

function blockToHtml(block: ChatMarkdownBlock, tight: boolean): string {
  switch (block.type) {
    case "html":
      return block.html;
    case "paragraph":
      return tight ? block.html : `<p part="p">${block.html}</p>`;
    case "code": {
      const lang = block.language ? ` data-lang="${escapeHtml(block.language)}"` : "";
      return `<pre part="code-block" class="vu-md-code"${lang}><code>${escapeHtml(block.code)}</code></pre>`;
    }
    case "quote":
      return `<blockquote part="blockquote">${blocksToHtml(block.blocks)}</blockquote>`;
    case "list": {
      const tag = block.ordered ? "ol" : "ul";
      const start = block.ordered && block.start !== 1 ? ` start="${block.start}"` : "";
      const items = block.items.map((item) => {
        const box =
          item.done === null
            ? ""
            : `<input type="checkbox" disabled${item.done ? " checked" : ""} aria-label="${escapeHtml(taskLabel(item.done))}" /> `;
        return `<li part="li"${box ? ' class="task"' : ""}>${box}${blocksToHtml(item.blocks, !isLooseItem(item))}</li>`;
      });
      return `<${tag} part="${tag}"${start}>${items.join("")}</${tag}>`;
    }
  }
}

/** Convert chat markdown into safe HTML. */
export function renderChatMarkdown(source: string, options: ChatMarkdownOptions = {}): string {
  return blocksToHtml(parseChatMarkdown(source, options));
}
