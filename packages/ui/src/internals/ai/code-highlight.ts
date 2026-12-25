import { css, html, nothing, type TemplateResult } from "lit";

/** Token classes the code views colour. */
export type CodeTokenKind =
  | "plain"
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "type"
  | "property"
  | "tag"
  | "attr"
  | "punct";

export type CodeToken = { kind: CodeTokenKind; text: string };

type Rule = [CodeTokenKind, RegExp];

const C_KEYWORDS =
  "abstract|as|async|await|break|case|catch|class|const|continue|debugger|declare|default|delete|do|else|enum|export|extends|false|finally|for|from|function|get|if|implements|import|in|instanceof|interface|is|keyof|let|module|namespace|new|null|of|private|protected|public|readonly|return|satisfies|set|static|super|switch|this|throw|true|try|type|typeof|undefined|var|void|while|with|yield|fn|func|go|impl|match|mod|mut|pub|struct|trait|use|where|package|defer|chan|select|range|map|int|string|bool|float|double|char|long|short|byte|unsigned|signed|final|throws|override|virtual|sealed|internal|val|object|when|lateinit|elif|def|lambda|pass|raise|None|True|False|and|or|not|global|nonlocal|assert|del|except|self";

const C_LIKE: Rule[] = [
  ["comment", /^\/\/.*/],
  /* "# note" and "#!" are comments wherever they appear; "#name" is a private field. */
  ["comment", /^#(?:[\s!].*|$)/],
  ["property", /^#[A-Za-z_$][\w$]*/],
  ["string", /^`(?:\\.|[^`\\])*`?/],
  ["string", /^"(?:\\.|[^"\\])*"?/],
  ["string", /^'(?:\\.|[^'\\])*'?/],
  ["number", /^(?:0[xob][\da-f_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?)\b/i],
  ["keyword", new RegExp(`^(?:${C_KEYWORDS})\\b`)],
  ["type", /^[A-Z][A-Za-z0-9_]*\b/],
  ["function", /^[A-Za-z_$][\w$]*(?=\s*\()/],
  ["plain", /^[A-Za-z_$][\w$]*/],
  ["punct", /^[{}()[\];,.:?<>=!+\-*/%&|^~@]+/],
];

const HASH_COMMENT: Rule = ["comment", /^#(?!\[).*/];
/** Languages where `#` starts a comment and `//` and block comments do too. */
const HASH_C_LIKE: Rule[] = [HASH_COMMENT, ...C_LIKE];
/** Languages where only `#` starts a comment. */
const HASH_LIKE: Rule[] = [["comment", /^#.*/], ...C_LIKE.slice(1)];

const JSON_RULES: Rule[] = [
  ["property", /^"(?:\\.|[^"\\])*"(?=\s*:)/],
  ["string", /^"(?:\\.|[^"\\])*"?/],
  ["number", /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i],
  ["keyword", /^(?:true|false|null)\b/],
  ["punct", /^[{}[\],:]/],
];

const CSS_RULES: Rule[] = [
  ["comment", /^\/\*.*?(?:\*\/|$)/],
  ["string", /^"(?:\\.|[^"\\])*"?|^'(?:\\.|[^'\\])*'?/],
  ["keyword", /^@[\w-]+/],
  ["property", /^-{0,2}[a-z][\w-]*(?=\s*:(?!:)(?![^{;]{0,400}\{))/i],
  ["number", /^-?\d*\.?\d+(?:%|[a-z]+)?/i],
  ["function", /^[\w-]+(?=\()/],
  ["type", /^[.#:][\w-]+/],
  ["plain", /^[\w-]+/],
  ["punct", /^[{}();:,>+~*=[\]]/],
];

const HTML_RULES: Rule[] = [
  ["comment", /^<!--.*?(?:-->|$)/],
  ["tag", /^<\/?[\w-]+/],
  ["tag", /^\/?>/],
  ["attr", /^[\w:-]+(?==)/],
  ["string", /^"[^"]*"?|^'[^']*'?/],
  ["punct", /^=/],
  ["plain", /^[^<"'=\s>]+/],
];

const SHELL_RULES: Rule[] = [
  ["comment", /^#.*/],
  ["string", /^"(?:\\.|[^"\\])*"?|^'[^']*'?/],
  [
    "keyword",
    /^(?:if|then|else|elif|fi|for|in|do|done|while|case|esac|function|export|local|return|sudo)\b/,
  ],
  ["property", /^\$\{?[\w@#?*!-]+\}?/],
  ["attr", /^--?[\w-]+/],
  ["plain", /^[\w./:@%+=-]+/],
  ["punct", /^[|&;<>(){}[\]]+/],
];

/** Rule sets by language id; a map, so an id such as "constructor" finds nothing. */
const RULES = new Map<string, Rule[]>(
  (
    [
      [JSON_RULES, "json"],
      [CSS_RULES, "css scss"],
      [HTML_RULES, "html xml svg vue"],
      [SHELL_RULES, "bash sh shell zsh console"],
      [HASH_C_LIKE, "php hcl terraform tf"],
      [
        HASH_LIKE,
        "python py ruby rb yaml yml toml perl pl r elixir ex exs julia jl nim nix powershell ps1 dockerfile docker makefile make cmake graphql gql ini conf properties coffee coffeescript crystal awk tcl fish gitignore dotenv env",
      ],
    ] as [Rule[], string][]
  ).flatMap(([rules, ids]) => ids.split(" ").map((id): [string, Rule[]] => [id, rules])),
);

/** Languages coloured by the C-like rules (everything not listed above falls back to them). */
export function rulesFor(language: string): Rule[] {
  return RULES.get(language.trim().toLowerCase()) ?? C_LIKE;
}

const MEMBER_RULES = new Set([C_LIKE, HASH_C_LIKE, HASH_LIKE]);
const BLOCK_COMMENT_RULES = new Set([C_LIKE, HASH_C_LIKE, CSS_RULES]);

/** Last token that is not whitespace. */
function lastSolid(out: CodeToken[]): CodeToken | undefined {
  for (let i = out.length - 1; i >= 0; i--) if (out[i]!.text.trim()) return out[i];
  return undefined;
}

/** Refines a plain word by what precedes it: a member after ".", a command at a shell line start. */
function contextKind(kind: CodeTokenKind, out: CodeToken[], rules: Rule[]): CodeTokenKind {
  if (kind !== "plain") return kind;
  const prev = lastSolid(out);
  if (MEMBER_RULES.has(rules) && prev?.kind === "punct" && prev.text.endsWith("."))
    return "property";
  if (rules === SHELL_RULES && (!prev || (prev.kind === "punct" && /[|&;]$/.test(prev.text)))) {
    return "function";
  }
  return kind;
}

/** Block comments that span lines in C-like / CSS sources. */
const BLOCK_OPEN = /\/\*/;

/**
 * Splits source into lines of coloured tokens. Line based with one carried state (an open block
 * comment), so it stays fast on large files and safe on partial (streaming) input.
 */
export function tokenizeCode(code: string, language = ""): CodeToken[][] {
  const rules = rulesFor(language);
  const blockComments = BLOCK_COMMENT_RULES.has(rules);
  let inBlock = false;
  return code
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      const out: CodeToken[] = [];
      let rest = line;
      const push = (kind: CodeTokenKind, text: string) => {
        const last = out[out.length - 1];
        if (last && last.kind === kind) last.text += text;
        else out.push({ kind, text });
      };
      while (rest.length) {
        if (inBlock) {
          const end = rest.indexOf("*/");
          if (end < 0) {
            push("comment", rest);
            break;
          }
          push("comment", rest.slice(0, end + 2));
          rest = rest.slice(end + 2);
          inBlock = false;
          continue;
        }
        const ws = /^\s+/.exec(rest);
        if (ws) {
          push("plain", ws[0]);
          rest = rest.slice(ws[0].length);
          continue;
        }
        if (blockComments && BLOCK_OPEN.test(rest.slice(0, 2))) {
          inBlock = true;
          push("comment", "/*");
          rest = rest.slice(2);
          continue;
        }
        let matched = false;
        for (const [kind, re] of rules) {
          const hit = re.exec(rest);
          if (hit && hit[0]) {
            push(contextKind(kind, out, rules), hit[0]);
            rest = rest.slice(hit[0].length);
            matched = true;
            break;
          }
        }
        if (!matched) {
          push("plain", rest[0]!);
          rest = rest.slice(1);
        }
      }
      return out;
    });
}

/** One line of coloured tokens (empty lines keep their height). */
export function renderTokens(tokens: CodeToken[]): TemplateResult | string {
  if (!tokens.length) return "\u200b";
  return html`${tokens.map((t) =>
    t.kind === "plain" ? t.text : html`<span class="tok-${t.kind}">${t.text}</span>`,
  )}`;
}

/** Highlighted lines with an optional line-number gutter. */
export function renderCodeLines(
  lines: CodeToken[][],
  options: { numbers?: boolean; start?: number } = {},
): TemplateResult {
  const start = options.start ?? 1;
  return html`${lines.map(
    (tokens, i) =>
      html`<span class="line"
        >${
          options.numbers ? html`<span class="ln" aria-hidden="true">${start + i}</span>` : nothing
        }<span class="lc">${renderTokens(tokens)}</span></span
      >`,
  )}`;
}

/**
 * Syntax colours from theme text tokens (each ≥ 4.5:1 on surfaces in light and dark), plus the
 * line / gutter layout shared by code views. Override per host with the `--code-*` properties.
 */
export const codeSyntaxStyles = css`
  :host {
    --code-keyword: var(--vu-color-accent-text);
    --code-string: var(--vu-color-success-text);
    --code-number: var(--vu-color-warning-text);
    --code-comment: var(--vu-color-muted);
    --code-function: color-mix(
      in oklab,
      var(--vu-color-accent-text) 55%,
      var(--vu-color-danger-text)
    );
    --code-type: color-mix(in oklab, var(--vu-color-accent-text) 55%, var(--vu-color-danger-text));
    --code-property: var(--vu-color-foreground);
    --code-tag: var(--vu-color-danger-text);
    --code-attr: var(--vu-color-warning-text);
    --code-punct: color-mix(in oklab, var(--vu-color-foreground) 70%, transparent);
  }

  .tok-keyword {
    color: var(--code-keyword);
  }

  .tok-string {
    color: var(--code-string);
  }

  .tok-number {
    color: var(--code-number);
  }

  .tok-comment {
    color: var(--code-comment);
    font-style: italic;
  }

  .tok-function {
    color: var(--code-function);
  }

  .tok-type {
    color: var(--code-type);
  }

  .tok-property {
    color: var(--code-property);
  }

  .tok-tag {
    color: var(--code-tag);
  }

  .tok-attr {
    color: var(--code-attr);
  }

  .tok-punct {
    color: var(--code-punct);
  }

  /* Code is always laid out left to right, also inside RTL pages. */
  .code {
    direction: ltr;
    text-align: left;
    unicode-bidi: isolate;
    font-family: var(--vu-font-mono);
    font-variant-ligatures: none;
    tab-size: 2;
  }

  .line {
    display: flex;
    min-block-size: 1lh;
  }

  .ln {
    flex: 0 0 auto;
    min-inline-size: var(--code-gutter, 3ch);
    padding-inline-end: var(--vu-space-3);
    text-align: right;
    color: var(--vu-color-muted);
    user-select: none;
    font-variant-numeric: tabular-nums;
  }

  .lc {
    flex: 1 1 auto;
    min-inline-size: 0;
    white-space: pre;
  }

  :host([wrap]) .lc {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  @media (forced-colors: active) {
    [class^="tok-"] {
      color: CanvasText;
    }
  }
`;
