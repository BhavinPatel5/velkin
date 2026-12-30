import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const chatMarkdownStyles = css`
  :host {
    display: block;
    /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
    min-inline-size: 0;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-md, 1.55);
    color: inherit;
  }

  :host([size="sm"]) {
    font-size: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    font-size: var(--vu-font-size-lg);
  }

  [part="base"] :is(h1, h2, h3) {
    margin: 0 0 var(--vu-space-2);
    font-weight: var(--vu-font-weight-semibold, 600);
    line-height: var(--vu-line-height-sm, 1.3);
  }

  [part="base"] h1 {
    font-size: 1.35em;
  }

  [part="base"] h2 {
    font-size: 1.2em;
  }

  [part="base"] h3 {
    font-size: 1.05em;
  }

  [part="base"] h4 {
    font-size: 1em;
  }

  [part="base"] :is(p, ul, ol, blockquote, pre, hr, [part="table-wrap"]) {
    margin: 0 0 var(--vu-space-2-5);
  }

  [part="base"] :is(p, ul, ol, blockquote, pre, hr, [part="table-wrap"]):last-child {
    margin-block-end: 0;
  }

  [part="base"] :is(ul, ol) {
    padding-inline-start: var(--vu-space-5);
  }

  [part="base"] li + li {
    margin-block-start: var(--vu-space-1);
  }

  [part="base"] blockquote {
    border-inline-start: 3px solid var(--vu-color-separator);
    padding-inline-start: var(--vu-space-3);
    color: color-mix(in oklab, currentColor 78%, transparent);
  }

  [part="base"] code {
    font-family: var(--vu-font-mono, ui-monospace, monospace);
    font-size: 0.9em;
    padding: 0.1em 0.35em;
    border-radius: var(--vu-radius-sm);
    background: color-mix(in oklab, var(--vu-color-surface-tertiary) 80%, transparent);
  }

  [part="base"] pre {
    overflow: auto;
    padding: var(--vu-space-3);
    border-radius: var(--vu-radius-md);
    border: var(--vu-border-width) solid var(--vu-color-border);
    background: var(--vu-color-surface-tertiary);
    color: var(--vu-color-surface-tertiary-foreground);
  }

  [part="base"] pre code {
    padding: 0;
    background: transparent;
    border-radius: 0;
  }

  /* Fenced code renders as a code block card between paragraphs. */
  [part="base"] vu-code-block {
    display: block;
    margin-block: var(--vu-space-2);
  }

  [part="base"] a {
    color: var(--vu-color-accent-text);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.15em;
  }

  [part="base"] a:hover {
    text-decoration-thickness: 2px;
  }

  [part="base"] hr {
    border: 0;
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    margin: var(--vu-space-4) 0;
  }

  [part="base"] li > :is(ul, ol) {
    margin: var(--vu-space-1) 0 0;
  }

  /* Task items: the checkbox replaces the bullet. */
  [part="base"] li.task {
    list-style: none;
    margin-inline-start: calc(var(--vu-space-5) * -1 + var(--vu-space-1));
  }

  [part="base"] li.task input {
    margin: 0 var(--vu-space-1-5) 0 0;
    vertical-align: -0.1em;
    accent-color: var(--vu-color-accent);
  }

  [part="base"] del {
    color: var(--vu-color-muted);
  }

  [part="base"] hr {
    border: 0;
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  /* Tables scroll sideways inside the reply instead of widening it. */
  [part="table-wrap"] {
    max-inline-size: 100%;
    overflow-x: auto;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-md);
  }

  [part="table"] {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.92em;
    font-variant-numeric: tabular-nums;
  }

  [part="table"] :is(th, td) {
    padding: var(--vu-space-1-5) var(--vu-space-2-5);
    text-align: start;
    vertical-align: top;
  }

  [part="table"] th {
    background: var(--vu-color-fill-secondary);
    font-weight: var(--vu-font-weight-semibold);
  }

  [part="table"] tr + tr td,
  [part="table"] tbody tr:first-child td {
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="image"] {
    display: block;
    max-inline-size: 100%;
    border-radius: var(--vu-radius-md);
  }

  [part="image-load"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-1-5) var(--vu-space-2-5);
    border: var(--vu-border-width) dashed var(--vu-color-border);
    border-radius: var(--vu-radius-md);
    background: transparent;
    color: var(--vu-color-accent-text);
    font: inherit;
    font-size: 0.92em;
    cursor: pointer;
  }

  [part="image-load"] .host {
    color: var(--vu-color-muted);
  }

  [part="image-load"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="image-load"]:focus-visible')}

  [part="math"] {
    font-family: var(--vu-font-mono);
  }

  [part="math-block"] {
    display: block;
    overflow-x: auto;
    text-align: center;
  }
`;
