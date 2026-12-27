import { css } from "lit";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const audioPlayerStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-foreground);
    --audio-player-pad: var(--vu-space-2);
    --audio-player-radius: var(--vu-radius-surface);
    --audio-player-color: var(--vu-color-accent-text);
  }
  :host([layout="card"]) {
    --audio-player-pad: var(--vu-space-4);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    box-sizing: border-box;
    padding: var(--audio-player-pad);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--audio-player-radius);
  }
  :host([layout="card"]) [part="base"] {
    flex-direction: column;
    align-items: stretch;
    gap: var(--vu-space-3);
  }
  :host([variant="elevated"]) [part="base"] {
    border-color: var(--vu-color-border);
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
    box-shadow: var(--vu-shadow-surface);
  }
  :host([variant="soft"]) [part="base"] {
    background: var(--vu-color-fill-secondary);
  }
  :host([variant="ghost"]) [part="base"] {
    padding: 0;
    border: 0;
  }

  .header {
    display: flex;
    align-items: center;
    gap: var(--vu-space-3);
    min-inline-size: 0;
  }

  [part="start"] {
    display: flex;
    flex: none;
  }
  ${collapseWhenSlotMissing("start", '[part="start"]')}

  .titles {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    align-items: flex-start;
    min-inline-size: 0;
  }
  [part="heading"],
  [part="artist"] {
    max-inline-size: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part="heading"] {
    font-weight: var(--vu-font-weight-medium);
  }
  [part="artist"] {
    color: var(--vu-color-muted);
  }
  :host([layout="card"]) [part="heading"] {
    font-size: var(--vu-font-size-md);
    font-weight: var(--vu-font-weight-semibold);
  }
  /* One line in the row: "Title  Artist". */
  :host([layout="compact"]) .titles {
    flex-direction: row;
    gap: var(--vu-space-1-5);
    font-size: var(--vu-font-size-xs);
  }
  /* The title is cut last. */
  :host([layout="compact"]) [part="artist"] {
    flex-shrink: 1000;
  }

  .main {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    justify-content: center;
    gap: var(--vu-space-half);
    min-inline-size: 0;
  }

  vu-waveform {
    --waveform-color: var(--audio-player-color);
    /* Waiting for the length is not a dimmed control. */
    --vu-opacity-disabled-control: 1;
  }

  [part="time"] {
    flex: none;
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-variant-numeric: tabular-nums;
  }
  :host([layout="compact"]) [part="time"] {
    min-inline-size: 4ch;
    text-align: end;
  }
  :host([layout="card"]) [part="time"] {
    display: flex;
    justify-content: space-between;
  }

  [part="controls"] {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--vu-space-2);
  }
  .volume {
    grid-column: 3;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--vu-space-1);
    min-inline-size: 0;
  }
  [part="play"] {
    grid-column: 2;
    flex: none;
  }
  /* The icon stays in place under the spinner, so play still turns into pause when the sound
     arrives. */
  [part="play"] vu-icon {
    transition:
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
      scale var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  [part="play"] vu-icon[data-waiting] {
    opacity: 0;
    scale: 0.7;
  }
  [part="play"] vu-spinner {
    position: absolute;
    inset: 0;
    margin: auto;
    animation: spinner-in var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  @keyframes spinner-in {
    from {
      opacity: 0;
    }
  }
  [part="volume"] {
    flex: 0 1 5rem;
    --waveform-color: var(--vu-color-foreground);
  }
  /* Touch devices have volume keys, and some ignore a volume set by the page. */
  @media (hover: none) {
    [part="volume"] {
      display: none;
    }
  }

  .rate {
    font-variant-numeric: tabular-nums;
  }

  [part="error"] {
    display: flex;
    align-items: center;
    margin: 0;
    color: var(--vu-color-danger-text);
  }
  :host([layout="card"]) [part="error"] {
    min-block-size: calc(var(--vu-spacing) * 10);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="play"] vu-icon {
      transition: none;
    }
    [part="play"] vu-spinner {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    vu-waveform,
    [part="volume"] {
      --waveform-color: Highlight;
    }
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
