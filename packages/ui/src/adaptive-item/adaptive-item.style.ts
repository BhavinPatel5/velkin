import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";

export const adaptiveItemStyles = css`
  ${controlSizeMetricsTokens}

  :host {
    display: inline-flex;
    max-inline-size: 100%;
    box-sizing: border-box;
    color: inherit;
    font-family: var(--vu-font-sans);
    line-height: var(--vu-line-height-snug);

    /* Shell is a measure wrapper — slotted content owns its own hit padding, hover and press. */
    --adaptive-item-gap: var(--vu-csm-action-gap);
    --adaptive-item-py: 0px;
    --adaptive-item-px: 0px;
    --adaptive-item-font-size: var(--vu-csm-action-font-size);
    --adaptive-item-min-block-size: var(--vu-csm-action-min-block-size);
    --adaptive-item-radius: var(--vu-control-radius-sm);
  }

  /* The container is inert while disabled (no pointer / keyboard); the host keeps hit testing
     so the disabled cursor shows (rule 20: never pointer-events on the host). */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }

  .item-container {
    display: inline-flex;
    align-items: center;
    gap: var(--adaptive-item-gap);
    inline-size: auto;
    max-inline-size: 100%;
    min-block-size: var(--adaptive-item-min-block-size);
    padding-block: var(--adaptive-item-py);
    padding-inline: var(--adaptive-item-px);
    box-sizing: border-box;
    font-size: var(--adaptive-item-font-size);
    border-radius: var(--adaptive-item-radius);
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  :host([inoverflow]) {
    display: block;
    inline-size: 100%;
  }

  /* In the overflow menu the focused control gets the library's inset ring (as dropdown rows do)
     instead of the browser's outline; it fills the row so the ring frames the whole row. */
  :host([inoverflow]) ::slotted(*) {
    inline-size: 100%;
    box-sizing: border-box;
  }
  :host([inoverflow]) ::slotted(:focus-visible) {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
    border-radius: var(--menu-item-radius, var(--vu-radius-sm));
  }

  ${forcedColorsFocusRing(":host([inoverflow]) ::slotted(:focus-visible)", "calc(-1 * var(--vu-border-width-emphasis))")}

  :host([inoverflow]) .item-container {
    inline-size: 100%;
    justify-content: flex-start;
    padding-block: var(--menu-overlay-row-pad-block, var(--vu-space-1-5));
    padding-inline: var(--menu-overlay-row-pad-inline, var(--vu-space-2-5));
    font-size: var(--menu-overlay-row-font-size, var(--vu-font-size-sm));
    min-block-size: var(--menu-overlay-row-min-block-size, var(--vu-space-8));
    border-radius: var(--menu-item-radius, var(--vu-radius-sm));
  }

  /* Only overflow-menu rows paint a row hover / press. In the bar the slotted control owns its
     own hover, so the shell stays transparent (no second, differently sized hover shape). */
  @media (hover: hover) {
    :host([inoverflow]:not([disabled]):hover) .item-container {
      background-color: var(--vu-color-hover-tint);
    }
  }

  :host([inoverflow]:not([disabled]):active) .item-container {
    background-color: var(--vu-color-active-tint);
  }

  ::slotted(*) {
    min-inline-size: 0;
  }

  ::slotted(vu-button),
  ::slotted(vu-chip),
  ::slotted(vu-badge) {
    flex-shrink: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .item-container {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    :host([inoverflow]:not([disabled]):hover) .item-container {
      background-color: var(--vu-color-overlay-hover);
    }
  }

  @media (forced-colors: active) {
    :host([inoverflow]:not([disabled]):hover) .item-container {
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) {
      color: GrayText;
    }
  }
`;
