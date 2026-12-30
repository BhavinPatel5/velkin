import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { codeSyntaxStyles } from "../internals/ai/code-highlight.js";

export const codeDiffStyles = [
  codeSyntaxStyles,
  digitStyles,
  css`
    :host {
      display: block;
      /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
      min-inline-size: 0;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      color: var(--vu-color-foreground);
      --diff-font-size: var(--vu-font-size-sm);
      --diff-line: 1.25rem;
      --diff-add-bg: color-mix(in oklab, var(--vu-color-success) 14%, transparent);
      --diff-del-bg: color-mix(in oklab, var(--vu-color-danger) 12%, transparent);
      --diff-add-mark: var(--vu-color-success-text);
      --diff-del-mark: var(--vu-color-danger-text);
      --diff-max-block: 32rem;
      --code-gutter: 4ch;
    }

    :host([size="sm"]) {
      --diff-font-size: var(--vu-font-size-xs);
      --diff-line: 1.125rem;
    }

    :host([size="lg"]) {
      --diff-font-size: var(--vu-font-size-md);
      --diff-line: 1.5rem;
    }

    :host([hidden]) {
      display: none !important;
    }

    [part="base"] {
      container-type: inline-size;
      /* Width of a diff in a row or an inline box, where nothing else gives it one. */
      contain-intrinsic-inline-size: 40rem;
      background: var(--vu-color-surface);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-xl);
      overflow: hidden;
    }

    /* The file name is cut first. Only when it has no room left do the actions move below it. */
    [part="header"] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--vu-space-1) var(--vu-space-2-5);
      min-block-size: calc(var(--vu-space-1) * 10);
      box-sizing: border-box;
      /* The same room above, beside and below the buttons. */
      padding: var(--vu-space-1) var(--vu-space-1) var(--vu-space-1) var(--vu-space-3);
      border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
      font-size: var(--vu-font-size-xs);
      color: var(--vu-color-muted);
    }

    [part="filename"] {
      display: inline-flex;
      flex: 1 1 5rem;
      min-inline-size: 0;
      max-inline-size: max-content;
      align-items: center;
      gap: var(--vu-space-1-5);
      color: var(--vu-color-foreground);
      font-weight: var(--vu-font-weight-medium);
    }

    [part="filename"] vu-icon {
      flex: 0 0 auto;
      color: var(--vu-color-muted);
    }

    .path {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      direction: rtl;
      text-align: left;
      unicode-bidi: plaintext;
    }

    /* Signed counts ("+5", "−4") keep the sign in front in right-to-left layouts. */
    .added,
    .removed {
      unicode-bidi: isolate;
      direction: ltr;
    }

    [part="stats"] {
      display: inline-flex;
      flex: 0 0 auto;
      white-space: nowrap;
      gap: var(--vu-space-1-5);
      font-family: var(--vu-font-mono);
      font-variant-numeric: tabular-nums;
    }

    .added {
      color: var(--diff-add-mark);
    }

    .removed {
      color: var(--diff-del-mark);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      align-items: center;
      gap: var(--vu-space-half);
      margin-inline-start: auto;
    }

    .action-text {
      font-size: var(--vu-font-size-xs);
      font-weight: var(--vu-font-weight-medium);
      color: var(--vu-color-muted);
    }

    .action-text.strong {
      color: inherit;
      font-weight: var(--vu-font-weight-semibold);
    }

    [part="view-toggle"][pressed] .action-text {
      color: var(--vu-color-foreground);
    }

    /* Two columns are not readable here, so the way to them only takes room. */
    @container (max-width: 26rem) {
      [part="view-toggle"]:not([pressed]) {
        display: none;
      }
    }

    [part="body"] {
      max-block-size: var(--diff-max-block);
      overflow: auto;
      font-size: var(--diff-font-size);
      line-height: var(--diff-line);
      scrollbar-width: thin;
    }

    [part="body"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring-inset);
    }

    ${forcedColorsFocusRing('[part="body"]:focus-visible', "calc(-1 * var(--vu-border-width-emphasis))")}

    .hunk + .hunk {
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    }

    .hunk-header {
      position: sticky;
      inset-inline-start: 0;
      display: flex;
      align-items: center;
      gap: var(--vu-space-2);
      box-sizing: border-box;
      min-block-size: calc(var(--vu-space-1) * 9);
      padding-inline: var(--vu-space-3) var(--vu-space-1);
      background: color-mix(in oklab, var(--vu-color-foreground) 4%, transparent);
      font-family: var(--vu-font-sans);
      font-size: var(--vu-font-size-xs);
      color: var(--vu-color-muted);
    }

    .range {
      min-inline-size: 0;
      overflow: hidden;
      font-family: var(--vu-font-mono);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .decision {
      padding: 0 var(--vu-space-1-5);
      border-radius: var(--vu-radius-full);
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
      font-weight: var(--vu-font-weight-medium);
    }

    .fold {
      display: inline-grid;
      flex: 0 0 auto;
      place-items: center;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      padding: 0;
      border: 0;
      border-radius: var(--vu-radius-sm);
      background: transparent;
      color: inherit;
      cursor: pointer;
    }

    .fold vu-icon {
      font-size: 0.75rem;
      transition: rotate var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    .fold[aria-expanded="true"] vu-icon {
      rotate: 90deg;
    }

    :host(:dir(rtl)) .fold[aria-expanded="false"] vu-icon {
      rotate: 180deg;
    }

    @media (hover: hover) {
      .fold:hover {
        background: var(--vu-color-fill-secondary);
        color: var(--vu-color-foreground);
      }
    }

    .fold:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing(".fold:focus-visible")}

    @media (prefers-reduced-motion: reduce) {
      .fold vu-icon {
        transition: none;
      }
    }

    .hunk-actions {
      display: flex;
      flex: none;
      gap: var(--vu-space-half);
      margin-inline-start: auto;
    }

    .row {
      display: grid;
      grid-template-columns: var(--code-gutter) var(--code-gutter) 2ch minmax(0, 1fr);
      min-inline-size: max-content;
    }

    .split-row {
      display: grid;
      grid-template-columns: var(--code-gutter) minmax(0, 1fr) var(--code-gutter) minmax(0, 1fr);
    }

    .split-row .lc {
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .split-row .ln:nth-of-type(3),
    .split-row .ln.empty:nth-child(3) {
      border-inline-start: var(--vu-border-width) solid var(--vu-color-separator);
    }

    .ln {
      padding-inline: var(--vu-space-1) var(--vu-space-2);
      min-inline-size: 0;
    }

    /* Full secondary text: a fainter mix is unreadable, most of all on a tinted line. */
    .ln {
      color: var(--vu-color-muted);
    }

    .sign {
      text-align: center;
      user-select: none;
    }

    .lc {
      padding-inline-end: var(--vu-space-3);
    }

    .row.add,
    .lc.add,
    .ln.add {
      background: var(--diff-add-bg);
    }

    .row.del,
    .lc.del,
    .ln.del {
      background: var(--diff-del-bg);
    }

    .row.add .sign {
      color: var(--diff-add-mark);
    }

    .row.del .sign {
      color: var(--diff-del-mark);
    }

    /* Syntax colours sit on the page colour; a tinted line needs them a step stronger. */
    .row:is(.add, .del),
    .lc:is(.add, .del) {
      --code-keyword: color-mix(
        in oklab,
        var(--vu-color-accent-text) 90%,
        var(--vu-color-foreground)
      );
      --code-string: color-mix(
        in oklab,
        var(--vu-color-success-text) 90%,
        var(--vu-color-foreground)
      );
    }

    /* An undone change shows what will stay: its lines turn grey on a faint tint. */
    @media (forced-colors: none) {
      .hunk.undone :is(.row, .lc):is(.add, .del),
      .hunk.undone :is(.row, .lc):is(.add, .del) :is(.sign, [class^="tok-"]) {
        color: var(--vu-color-muted);
      }
    }

    .hunk.undone :is(.row, .lc, .ln).add {
      background: color-mix(in oklab, var(--diff-add-bg) 45%, transparent);
    }

    .hunk.undone :is(.row, .lc, .ln).del {
      background: color-mix(in oklab, var(--diff-del-bg) 45%, transparent);
    }

    .lc.empty,
    .ln.empty {
      background: repeating-linear-gradient(
        135deg,
        transparent 0 4px,
        color-mix(in oklab, var(--vu-color-foreground) 4%, transparent) 4px 5px
      );
    }

    .empty-state {
      margin: 0;
      padding: var(--vu-space-4);
      font-family: var(--vu-font-sans);
      color: var(--vu-color-muted);
      text-align: center;
    }

    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    @media (forced-colors: active) {
      .row.add,
      .row.del,
      .lc.add,
      .lc.del {
        forced-color-adjust: none;
        background: Canvas;
        color: CanvasText;
      }

      .row.add .sign,
      .row.del .sign {
        color: Highlight;
      }

      .row:is(.add, .del) .ln {
        color: CanvasText;
      }
    }
  `,
];
