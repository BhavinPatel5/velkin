import { css } from "lit";
import {
  pressFeedback,
  pressFeedbackTokens,
} from "../../internals/styles/press-feedback.css.js";
import { forcedColorsSelected } from "../../internals/styles/forced-colors.css.js";

/**
 * Shared segment (`.btn`) recipe for `<vu-tab>` prop-mode segments and slotted `<vu-tab-item>`,
 * so the two cannot drift. Metrics come from the parent tab (`--tab-item-*`, `--tab-btn-gap`);
 * the fallbacks are the vu-tab md defaults, so an orphan item still matches the family.
 */
export const tabSegmentStyles = css`
  ${pressFeedbackTokens}

  .btn {
    position: relative;
    z-index: 1;
    appearance: none;
    border: 0;
    background: transparent;
    border-radius: var(--tab-segment-radius, var(--vu-control-radius-sm));
    box-sizing: border-box;
    font: inherit;
    font-weight: var(--vu-font-weight-normal);
    color: var(--vu-color-foreground, currentColor);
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
      var(--press-transition);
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

  /* Unselected segments get the family currentColor hover tint (not just a colour shift). */
  @media (hover: hover) {
    .btn:hover:not(:disabled):not([aria-disabled="true"]):not([aria-checked="true"]) {
      background-color: var(--tab-hover-bg, var(--vu-color-hover-tint));
    }
  }

  /* Unselected segments are regular, the selected one is medium. */
  .btn[aria-checked="true"] {
    color: var(--tab-active-fg, currentColor);
    font-weight: var(--vu-font-weight-medium);
  }

  /* Family press: 1px nudge (rule 71), reset under reduced motion. */
  ${pressFeedback(".btn", {
    mode: "nudge",
    transition: false,
    inert: '.btn:is(:disabled, [aria-disabled="true"])',
  })}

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
