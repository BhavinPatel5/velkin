import { css } from "lit";

export const statusBarStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-2xs);
    --status-bar-bg: var(--vu-color-surface-secondary);
    --status-bar-fg: var(--vu-color-muted);
    --status-bar-hover: var(--vu-color-fill-secondary);
  }

  /* On a tinted bar, item tones fall back to the bar's own text colour so they stay readable. */
  :host([tone="accent"]),
  :host([tone="danger"]) {
    --status-bar-tone-accent: currentColor;
    --status-bar-tone-warning: currentColor;
    --status-bar-tone-danger: currentColor;
  }

  :host([tone="accent"]) {
    --status-bar-bg: var(--vu-color-accent-soft);
    --status-bar-fg: var(--vu-color-accent-soft-foreground);
    --status-bar-hover: var(--vu-color-accent-soft-hover);
  }

  :host([tone="danger"]) {
    --status-bar-bg: var(--vu-color-danger-soft);
    --status-bar-fg: var(--vu-color-danger-soft-foreground);
    --status-bar-hover: var(--vu-color-danger-soft-hover);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: var(--vu-space-2);
    block-size: calc(var(--vu-spacing) * 6);
    padding-inline: var(--vu-space-1);
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    background: var(--status-bar-bg);
    color: var(--status-bar-fg);
    overflow: hidden;
  }

  .side {
    display: flex;
    align-items: stretch;
    gap: 1px;
    flex: 0 1 auto;
    min-inline-size: 0;
    overflow: hidden;
  }

  /* On a narrow bar both sides shorten their labels; neither pushes the other off screen. */
  .end {
    flex-shrink: 2;
    justify-content: flex-end;
  }
`;
