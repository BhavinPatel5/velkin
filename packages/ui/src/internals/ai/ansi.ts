import { css, html, type TemplateResult } from "lit";

/** SGR colour codes → theme text colour classes. */
const ANSI_CLASS: Record<number, string> = {
  31: "ansi-red",
  32: "ansi-green",
  33: "ansi-yellow",
  34: "ansi-blue",
  35: "ansi-magenta",
  36: "ansi-blue",
  90: "ansi-dim",
  91: "ansi-red",
  92: "ansi-green",
  93: "ansi-yellow",
  94: "ansi-blue",
  95: "ansi-magenta",
  96: "ansi-blue",
};

/** CSI, OSC (titles, links), other string and short sequences; a cut-off one at the end counts too. */
const ESCAPE_RE =
  // eslint-disable-next-line no-control-regex -- matching terminal escape sequences is the point
  /\u001b(?:\[([0-?]*)[ -/]*([@-~]?)|\][^\u0007\u001b\n]*(?:\u0007|\u001b\\)?|[PX^_][^\u001b\n]*(?:\u001b\\)?|[ -/]*[0-~]?)/g;

type AnsiStyle = { bold: boolean; dim: boolean; colour: string };

const NO_STYLE: AnsiStyle = { bold: false, dim: false, colour: "" };

/** Theme class for a 256-colour index: only the 16 named colours have one. */
function indexedColour(index: number): string {
  return ANSI_CLASS[index < 8 ? 30 + index : index < 16 ? 82 + index : -1] ?? "";
}

/** Applies the numbers of one `ESC [ … m` sequence. */
function applySgr(style: AnsiStyle, params: string): AnsiStyle {
  let next = { ...style };
  const codes = params.split(";");
  for (let i = 0; i < codes.length; i++) {
    /* "38:5:31" carries its own arguments; "38;5;31" uses the numbers after it. */
    const sub = codes[i]!.split(":").map(Number);
    const code = sub[0]!;
    if (code === 38 || code === 48 || code === 58) {
      const args = sub.length > 1 ? sub.slice(1) : codes.slice(i + 1, i + 3).map(Number);
      if (sub.length === 1) i += args[0] === 5 ? 2 : args[0] === 2 ? 4 : 0;
      if (code === 38) next.colour = args[0] === 5 ? indexedColour(args[1] ?? -1) : "";
    } else if (code === 0) next = { ...NO_STYLE };
    else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 22) next.bold = next.dim = false;
    else if ((code >= 30 && code <= 39) || (code >= 90 && code <= 97))
      next.colour = ANSI_CLASS[code] ?? "";
  }
  return next;
}

/** Renders terminal output with basic colour / bold / dim escape codes; everything else is stripped. */
export function renderAnsi(text: string): TemplateResult {
  const parts: TemplateResult[] = [];
  let style = NO_STYLE;
  /** Index of the first part on the current line, and whether a lone CR is waiting to restart it. */
  let line = 0;
  let restart = false;
  const push = (chunk: string) => {
    if (!chunk) return;
    const names = [style.bold && "ansi-bold", style.dim && "ansi-dim", style.colour];
    const classes = names.filter(Boolean).join(" ");
    parts.push(classes ? html`<span class=${classes}>${chunk}</span>` : html`${chunk}`);
  };
  const write = (raw: string) => {
    raw.split("\r").forEach((piece, i) => {
      if (i) restart = true;
      // eslint-disable-next-line no-control-regex -- bells and other controls have no glyph
      const chunk = piece.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "");
      if (!chunk) return;
      /* Text after a lone CR overwrites its line, as progress bars do; CR LF is a plain newline. */
      if (restart && !chunk.startsWith("\n")) parts.length = line;
      restart = false;
      const end = chunk.lastIndexOf("\n") + 1;
      push(chunk.slice(0, end));
      if (end) line = parts.length;
      push(chunk.slice(end));
    });
  };
  let last = 0;
  for (const m of text.matchAll(ESCAPE_RE)) {
    write(text.slice(last, m.index));
    if (m[2] === "m" && /^[\d;:]*$/.test(m[1]!)) style = applySgr(style, m[1]!);
    last = m.index + m[0].length;
  }
  write(text.slice(last));
  return html`${parts}`;
}

/** Colours for `renderAnsi` output, from theme text colours (`--code-function` for magenta). */
export const ansiStyles = css`
  .ansi-bold {
    font-weight: var(--vu-font-weight-bold);
  }

  .ansi-dim {
    color: var(--vu-color-muted);
  }

  .ansi-red {
    color: var(--vu-color-danger-text);
  }

  .ansi-green {
    color: var(--vu-color-success-text);
  }

  .ansi-yellow {
    color: var(--vu-color-warning-text);
  }

  .ansi-blue {
    color: var(--vu-color-accent-text);
  }

  .ansi-magenta {
    color: var(--code-function, var(--vu-color-accent-text));
  }
`;
