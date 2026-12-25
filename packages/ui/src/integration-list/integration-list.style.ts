import { css } from "lit";

export const integrationListStyles = css`
  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    margin-block-end: var(--vu-space-2);
  }

  h3 {
    margin: 0;
    font-size: var(--vu-font-size-sm);
    font-weight: var(--vu-font-weight-semibold);
  }

  ul {
    margin: 0;
    padding: 0;
    overflow: hidden;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-lg);
    background: var(--vu-color-surface);
    list-style: none;
  }

  [part="item"] {
    display: flex;
    /* In a narrow list the actions move below the text instead of squeezing it. */
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2) var(--vu-space-3);
    padding: var(--vu-space-2-5) var(--vu-space-3);
  }

  [part="item"] + [part="item"] {
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  .icon {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: 1.05rem;
  }

  .body {
    display: grid;
    flex: 1 1 9rem;
    gap: 2px;
    min-inline-size: 0;
  }

  .name {
    font-weight: var(--vu-font-weight-medium);
  }

  .description,
  .meta {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  /* The separator sits in the gap; when the detail wraps to its own line, the clip hides it. */
  .meta {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--vu-space-4);
    row-gap: calc(var(--vu-space-1) / 2);
    overflow: hidden;
  }

  .status {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
  }

  .dot {
    flex: none;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-muted);
  }

  [data-status="connected"] .dot {
    background: var(--vu-color-success);
  }

  [data-status="connecting"] .dot {
    background: var(--vu-color-accent);
  }

  [data-status="needs-auth"] .dot {
    background: var(--vu-color-warning);
  }

  [data-status="error"] .dot {
    background: var(--vu-color-danger);
  }

  [data-status="error"] .status {
    color: var(--vu-color-danger-text);
  }

  /* App-supplied text (paths, counts, errors) takes its direction from its own content, but
     stays aligned with the row. */
  .description,
  .detail,
  .error {
    unicode-bidi: plaintext;
    text-align: left;
  }

  :host(:dir(rtl)) :is(.description, .detail, .error) {
    text-align: right;
  }

  .detail {
    position: relative;
  }

  .detail::before {
    content: "·";
    position: absolute;
    inset-inline-end: calc(100% + var(--vu-space-2) - 0.25em);
  }

  .error {
    color: var(--vu-color-danger-text);
    font-size: var(--vu-font-size-xs);
  }

  .actions {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: var(--vu-space-2);
    margin-inline-start: auto;
  }

  .empty {
    margin: 0;
    color: var(--vu-color-muted);
  }

  /* The switch is named "Use <name>" for assistive tech; the row already shows the name. */
  vu-switch::part(text) {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
