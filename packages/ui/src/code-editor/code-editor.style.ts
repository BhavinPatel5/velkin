import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const codeEditorStyles = css`
  :host {
    position: relative;
    display: block;
    min-block-size: 0;
    font-family: var(--vu-font-sans);
    --editor-font: var(--vu-font-mono);
    --editor-font-size: 0.8125rem;
    --editor-line: 1.25rem;
    --editor-pad: var(--vu-space-3);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    block-size: 100%;
    overflow: auto;
    background: var(--vu-color-surface);
    color: var(--vu-color-foreground);
  }

  [part="gutter"] {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    padding-block: var(--editor-pad);
    background: var(--vu-color-surface);
    font-family: var(--editor-font);
    font-size: var(--editor-font-size);
    line-height: var(--editor-line);
    color: var(--vu-color-muted);
    user-select: none;
  }

  .no-gutter [part="gutter"] {
    min-inline-size: var(--vu-space-1);
  }

  .gl {
    position: relative;
    min-inline-size: 2.5ch;
    padding-inline: var(--vu-space-3) var(--vu-space-2);
    text-align: end;
    font-variant-numeric: tabular-nums;
  }

  .gl.current {
    color: var(--vu-color-foreground);
  }

  /* Change bar on the gutter's trailing edge. */
  .gl[data-change]::after {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 3px;
  }

  .gl[data-change="added"]::after {
    background: var(--vu-color-success);
  }

  .gl[data-change="modified"]::after {
    background: var(--vu-color-accent);
  }

  .gl[data-change="deleted"]::after {
    inset-block: auto -3px;
    block-size: 6px;
    inline-size: 6px;
    border-radius: 0 var(--vu-radius-xs) var(--vu-radius-xs) 0;
    background: var(--vu-color-danger);
  }

  .code {
    position: relative;
    display: grid;
    min-inline-size: 0;
  }

  /* The highlighted text and the transparent text area are stacked in one grid cell with identical metrics. */
  .highlight,
  textarea {
    grid-area: 1 / 1;
    box-sizing: border-box;
    margin: 0;
    padding: var(--editor-pad) var(--editor-pad) var(--editor-pad) var(--vu-space-2);
    border: 0;
    font-family: var(--editor-font);
    font-size: var(--editor-font-size);
    line-height: var(--editor-line);
    letter-spacing: 0;
    tab-size: 2;
    white-space: pre;
    word-wrap: normal;
  }

  .highlight {
    min-inline-size: 100%;
    inline-size: max-content;
    /* Room for a suggestion that ends below the last line of the code. */
    min-block-size: calc(2 * var(--editor-pad) + var(--ghost-end, 0) * var(--editor-line));
    pointer-events: none;
  }

  .line {
    display: block;
    min-block-size: var(--editor-line);
  }

  .line.current {
    position: relative;
    margin-inline: calc(var(--vu-space-2) * -1) calc(var(--editor-pad) * -1);
    padding-inline: var(--vu-space-2) var(--editor-pad);
    background: color-mix(in oklab, var(--vu-color-foreground) 4%, transparent);
  }

  .ghost {
    color: var(--vu-color-muted);
    opacity: 0.75;
    font-style: italic;
  }

  /* Further lines cover the code below: moving it would part it from its numbers and its caret. */
  .ghost-rest {
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    box-sizing: border-box;
    min-inline-size: 100%;
    padding-inline: var(--vu-space-2) var(--editor-pad);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
    background: var(--vu-color-surface);
  }

  textarea {
    inline-size: 100%;
    block-size: 100%;
    overflow: hidden;
    resize: none;
    background: transparent;
    color: transparent;
    caret-color: var(--vu-color-foreground);
  }

  textarea::selection {
    background: color-mix(in oklab, var(--vu-color-accent) 28%, transparent);
    color: transparent;
  }

  /* Focus edge drawn above the sticky gutter. */
  :host(:focus-within)::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--vu-color-accent) 45%, transparent);
    pointer-events: none;
  }

  ${forcedColorsFocusRing(":host(:focus-within)::after", "calc(-1 * var(--vu-border-width-emphasis))")}

  [part="inline-edit"] {
    position: absolute;
    /* Sits on line boundaries, exactly two lines tall, under the edited line. */
    inset-block-start: calc(var(--editor-pad) + var(--edit-line) * var(--editor-line));
    box-sizing: border-box;
    block-size: calc(var(--editor-line) * 2);
    inset-inline-start: var(--vu-space-2);
    z-index: var(--vu-z-raised);
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    inline-size: min(28rem, calc(100% - var(--vu-space-4)));
    padding-inline: var(--vu-space-2);
    border: var(--vu-border-width) solid var(--vu-color-accent);
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-surface);
    box-shadow: var(--vu-shadow-2);
    font-size: var(--vu-font-size-xs);
  }

  [part="inline-edit"] vu-icon {
    color: var(--vu-color-accent-text);
  }

  [part="inline-edit"] input {
    flex: 1 1 auto;
    min-inline-size: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  /* Focus shows as the editor's accent edge and the prompt's accent border. */
  textarea:focus-visible,
  [part="inline-edit"] input:focus-visible {
    outline: none;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
