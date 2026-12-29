import { css } from "lit";
import { forcedColorsSelected } from "../../internals/styles/forced-colors.css.js";

/**
 * Shared segment (`.btn`) recipe for `<vu-tab>` prop-mode segments and slotted `<vu-tab-item>`,
 * so the two cannot drift. Metrics come from the parent tab (`--tab-item-*`, `--tab-btn-gap`);
 * the fallbacks are the vu-tab md defaults, so an orphan item still matches the family.
 */
export const tabSegmentStyles = css`
  .btn {
    position: relative;
    z-index: 1;
    appearance: none;
    border: 0;
    background: transparent;
    border-radius: var(--tab-segment-radius, var(--vu-control-radius-sm));
    box-sizing: border-box;
    font: inherit;
    font-weight: var(--vu-font-weight-medium);
    color: var(--vu-color-muted);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--tab-btn-gap, var(--vu-csm-action-gap, var(--vu-space-1-5)));
    transition:
      color var(--tab-anim-ms, var(--vu-duration-normal))
        var(--tab-anim-ease, var(--vu-ease-out-cubic)),
      background-color var(--tab-anim-ms, var(--vu-duration-normal))
        var(--tab-anim-ease, var(--vu-ease-out-cubic)),
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
    outline: none;
    padding: var(--tab-item-pad, 0 var(--vu-space-3-5));
    min-width: var(--tab-item-min-w, var(--vu-control-height-md));
    min-height: var(--tab-item-min-h, calc(var(--vu-control-height-md) - var(--vu-space-1)));
  }

  :host([icononly]:not([block])) .btn {
    aspect-ratio: 1;
    padding: 0;
    min-width: var(--tab-item-min-h, calc(var(--vu-control-height-md) - var(--vu-space-1)));
    width: var(--tab-item-min-h, calc(var(--vu-control-height-md) - var(--vu-space-1)));
    height: var(--tab-item-min-h, calc(var(--vu-control-height-md) - var(--vu-space-1)));
  }

  @media (hover: hover) {
    .btn:hover:not(:disabled):not([aria-disabled="true"]):not([aria-checked="true"]) {
      background-color: var(--tab-hover-bg, transparent);
      opacity: 0.7;
    }
  }

  .btn[aria-checked="true"] {
    color: var(--tab-active-fg, var(--vu-color-segment-foreground));
  }

  .btn:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  .btn:is([disabled], [aria-disabled="true"]) {
    cursor: var(--vu-cursor-disabled, not-allowed);
    opacity: var(--vu-opacity-disabled-control);
  }

  vu-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
  }

  @media (prefers-reduced-motion: reduce) {
    .btn {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    .btn:focus-visible {
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
  }

  @media (forced-colors: active) {
    .btn:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
  }

  ${forcedColorsSelected('.btn[aria-checked="true"]')}
`;
