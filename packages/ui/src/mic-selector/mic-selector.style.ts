import { css } from "lit";

export const micSelectorStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 26rem;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
  }

  vu-dropdown {
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  /* Reads as a select: name at the start, chevron at the end. */
  [part="trigger"]::part(base) {
    justify-content: space-between;
    font-weight: var(--vu-font-weight-normal);
  }

  .device {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chevron {
    color: var(--vu-color-muted);
    font-size: 0.85em;
  }

  [part="meter"] {
    flex: 0 0 4rem;
  }

  [part="message"] {
    margin: var(--vu-space-1-5) 0 0;
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-danger-text);
  }
  [part="message"]:empty {
    margin: 0;
  }
`;
