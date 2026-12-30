import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const chatComposerStyles = css`
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;

    --chat-composer-bg: var(--fc-bg);
    --chat-composer-fg: var(--fc-fg);
    --chat-composer-border: var(--fc-border);
    --chat-composer-shadow: var(--fc-shadow);
    /* The corner runs around the round send button: its radius plus the room beside it. */
    --_inset: var(--vu-space-2);
    --chat-composer-radius: min(
      var(--vu-csm-action-min-block-size) / 2 + var(--_inset) + var(--vu-border-width),
      var(--vu-radius) * 4
    );
    --chat-composer-pad: var(--_inset);
    --chat-composer-gap: var(--vu-csm-field-gap);
    --chat-composer-font: var(--vu-csm-field-font-size);
  }

  :host([size="sm"]) {
    --_inset: var(--vu-space-1-5);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control, 0.5);
    pointer-events: none;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    gap: var(--chat-composer-gap);
    background: color-mix(
      in oklab,
      var(--chat-composer-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--chat-composer-fg);
    border: var(--chat-composer-border);
    border-radius: var(--chat-composer-radius);
    padding: var(--chat-composer-pad);
    box-shadow: var(--chat-composer-shadow);
    transition:
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      background var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* The ring marks the text field; the buttons and chips inside draw their own. */
  [part="base"]:has([part="textarea"]:focus-visible) {
    box-shadow: var(--vu-focus-ring);
  }

  @media (forced-colors: active) {
    [part="base"]:has([part="textarea"]:focus-visible) {
      outline: var(--vu-border-width-emphasis) solid Highlight;
    }
  }

  [part="attachments"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-2);
  }

  /* Clear of the round corners. */
  [part="attachments"],
  [part="context"] {
    padding: var(--vu-space-1) var(--vu-space-1) 0;
  }

  ${collapseWhenSlotMissing("attachments", '[part="attachments"]')}

  [part="end"],
  [part="actions"] {
    display: contents;
  }

  /* When the buttons would leave less than the text's basis, they wrap onto their own row. */
  [part="field"] {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--chat-composer-gap);
  }

  [part="textarea"] {
    flex: 1 1 9rem;
    min-inline-size: 0;
    /* The script sets the height to scrollHeight, which counts the padding. */
    box-sizing: border-box;
    resize: none;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--chat-composer-font);
    line-height: var(--vu-line-height-md, 1.5);
    max-block-size: 12rem;
    /* One line is as high as the round button, so both share a centre. */
    padding-block: max(var(--vu-space-1), (var(--vu-csm-action-min-block-size) - 1lh) / 2);
    padding-inline: var(--vu-space-2);
    caret-color: var(--vu-color-accent);
  }

  [part="textarea"]::placeholder {
    color: var(--vu-color-muted);
    opacity: 1;
  }

  /* As high as the send button: smaller tools sit on the centre line of the row. */
  [part="start"],
  [part="toolbar"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-1);
    min-block-size: var(--vu-csm-action-min-block-size);
    max-inline-size: 100%;
  }

  [part="start"] {
    min-inline-size: 0;
  }

  ${collapseWhenSlotMissing("start", '[part="start"]')}

  [part="toolbar"] {
    flex: none;
    justify-content: flex-end;
    margin-inline-start: auto;
  }

  [hidden] {
    display: none !important;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="base"] {
      transition: none;
    }
  }

  /* The paper plane points along the reading direction. */
  :host(:dir(rtl)) .send-glyph {
    scale: -1 1;
  }

  .send-box {
    position: relative;
    display: inline-flex;
  }

  /* A copy of the pressed button over the real one; its arrow leaves through the edge. */
  .flight {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: inline-flex;
    overflow: clip;
    border-radius: var(--vu-radius-full);
    pointer-events: none;
  }

  /* Stop reads as a small square inside the round button. */
  .stop-glyph {
    font-size: 0.7em;
  }

  [part="base"] {
    position: relative;
  }

  [part="context"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1-5);
  }

  /* The @ / / menu floats above the composer, on the overlay material used by menus. */
  .menu {
    position: absolute;
    inset-inline: 0;
    inset-block-end: calc(100% + var(--vu-space-1-5));
    z-index: var(--vu-z-popover);
    max-inline-size: 24rem;
    padding: var(--vu-space-1);
    border-radius: var(--vu-radius-menu);
    background: color-mix(in oklab, var(--vu-color-overlay) var(--vu-overlay-fill), transparent);
    -webkit-backdrop-filter: var(--vu-overlay-backdrop-filter);
    backdrop-filter: var(--vu-overlay-backdrop-filter);
    box-shadow:
      0 0 0 var(--vu-border-width) var(--vu-color-overlay-edge),
      var(--vu-shadow-overlay);
    color: var(--vu-color-overlay-foreground);
    animation: composer-menu-in var(--vu-duration-fast) var(--vu-ease-out-cubic) both;
  }

  .menu-title {
    padding: var(--vu-space-1) var(--vu-space-2) var(--vu-space-half);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    color: var(--vu-color-muted);
  }

  .menu ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    min-block-size: var(--vu-row-height-sm);
    padding-inline: var(--vu-space-1-5) var(--vu-space-2);
    border-radius: calc(var(--vu-radius-menu) - var(--vu-space-1));
    font-size: var(--vu-font-size-sm);
    cursor: default;
  }

  /* Highlighted row: the shared menu highlight (neutral fill). */
  .option[aria-selected="true"] {
    background: var(--vu-color-default);
  }

  .option-icon {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
  }

  .option-text {
    display: flex;
    align-items: baseline;
    gap: var(--vu-space-2);
    min-inline-size: 0;
  }

  .option-label {
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
  }

  .option[aria-selected="true"] .option-icon {
    color: inherit;
  }

  .option-command {
    font-family: var(--vu-font-mono);
    font-weight: var(--vu-font-weight-medium);
  }

  .option-detail {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-muted);
  }

  .option[aria-selected="true"] .option-detail {
    color: inherit;
    opacity: 0.85;
  }

  .menu-empty {
    padding: var(--vu-space-2);
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-muted);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes composer-menu-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu {
      animation-name: composer-menu-fade;
    }

    @keyframes composer-menu-fade {
      from {
        opacity: 0;
      }
    }
  }
`;
