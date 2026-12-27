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

  /* Both icons share their place: the crossed one is uncovered along its slash. */
  .mic {
    --mic-wipe: 0%;
    display: grid;
    font-size: var(--btn-icon-size);
  }
  .mic[data-muted] {
    --mic-wipe: 100%;
  }
  .mic > vu-icon {
    grid-area: 1 / 1;
    clip-path: inset(0 0 0 var(--mic-wipe));
    transition: clip-path var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
  }
  .mic > .off {
    clip-path: inset(0 calc(100% - var(--mic-wipe)) 0 0);
  }
  .mic[data-muted] > vu-icon {
    transition: clip-path var(--vu-duration-slow) var(--vu-ease-out-cubic);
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

  @media (prefers-reduced-motion: reduce) {
    .mic > vu-icon,
    .mic[data-muted] > vu-icon {
      transition: none;
    }
  }
`;
