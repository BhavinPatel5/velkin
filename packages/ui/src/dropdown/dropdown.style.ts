import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import {
  menuPanelInnerClip,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import { menuStackDividerHost } from "../internals/styles/menu-stack-dividers.css.js";
import { menuGlide } from "../internals/styles/menu-glide.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

export const dropdownStyles = css`
  ${overlaySurfaceGuard}
  ${overlaySurfaceTokens}

  :host {
    display: inline-block;
    /* A long trigger label is cut at the container, like a button outside a dropdown. */
    max-width: 100%;
    position: relative;
    font-family: var(--vu-font-sans);

    ${menuOverlayCohesionHost}
    --dropdown-panel-bg: var(--menu-overlay-bg);
    --dropdown-panel-fg: var(--menu-overlay-fg);
    --dropdown-shadow: var(--vu-shadow-overlay);
    /* Concentric corners: --vu-radius-menu at md; sm / lg shrink / grow with the panel inset so
       every size keeps the same row corner (radius-menu minus the md inset). */
    --dropdown-radius: max(
      0px,
      calc(var(--vu-radius-menu) - var(--vu-space-1-5) + var(--menu-overlay-pad))
    );
    --dropdown-pad: var(--menu-overlay-pad);
    --menu-panel-radius: var(--dropdown-radius);
    --menu-panel-pad: var(--dropdown-pad);
    ${menuPanelRadiusTokens}
    --dropdown-max-height: calc(var(--vu-spacing) * 80);
    --dropdown-left: 0px;
    --dropdown-top: 0px;
    --dropdown-viewport-max: calc(100vw - var(--vu-space-4));

    /* Role C′ overlay surface (shared module), aliased to menu cohesion (rule 61). */
    --overlay-surface-bg: var(--dropdown-panel-bg);
    --overlay-surface-fg: var(--dropdown-panel-fg);
    --overlay-surface-border: var(--menu-overlay-border);
    --overlay-surface-shadow: var(--dropdown-shadow);
    --overlay-surface-radius: var(--dropdown-radius);
    --overlay-surface-pad: var(--dropdown-pad);
    --overlay-surface-backdrop-filter: var(--menu-overlay-backdrop-filter);
  }

  ${menuOverlayCohesionSize}

  :host([trigger="submenu"]) {
    position: absolute;
    inline-size: 0;
    block-size: 0;
    overflow: visible;
    border: 0;
    padding: 0;
    margin: 0;
  }

  :host([trigger="submenu"]) [part="body"] {
    opacity: 1;
    pointer-events: auto;
  }

  [part="trigger"] {
    cursor: pointer;
    outline: none;
  }

  :host([disabled]) [part="trigger"] {
    cursor: var(--vu-cursor-disabled);
    opacity: var(--vu-opacity-disabled-control);
    pointer-events: none;
  }

  ${overlaySurface('[part="body"]')}

  [part="body"] {
    position: fixed;
    left: var(--dropdown-left, 0px);
    top: var(--dropdown-top, 0px);
    /* The UA popover style sets every inset to 0; with left + a max-content width an RTL
       document drops left (over-constrained) and pins the panel to the right edge. */
    right: auto;
    bottom: auto;
    inline-size: var(--dropdown-width, max-content);
    min-inline-size: min(
      var(--dropdown-width, var(--menu-overlay-min-inline-size)),
      var(--dropdown-viewport-max)
    );
    max-inline-size: var(--dropdown-viewport-max);
    margin: 0;
    outline: none;
    /* Clip slotted chrome to the panel curve; fixed/top-layer submenus escape this. */
    overflow: hidden;
    text-align: start;
  }

  /* width="trigger": at least the trigger width, grows for long rows. */
  :host([width="trigger"]) [part="body"] {
    inline-size: max-content;
    min-inline-size: var(--dropdown-width, var(--menu-overlay-min-inline-size));
  }

  [part="body-scroll"] {
    position: relative;
    display: flex;
    flex-direction: column;
    --menu-stack-gap: var(--vu-space-half);
    gap: var(--menu-stack-gap);
    overflow-x: hidden;
    overflow-y: auto;
    max-block-size: var(--dropdown-max-height);
    ${menuPanelInnerClip}
  }

  [part="body-scroll"] ::slotted(vu-divider) {
    ${menuStackDividerHost}
  }

  [part="body-scroll"] ::slotted(vu-dropdown-item) {
    --di-radius: var(--menu-item-radius);
  }

  /* Under the mouse one highlight moves from row to row; the rows only change their text. */
  ${menuGlide}
  [part="body-scroll"][data-gliding] ::slotted(vu-dropdown-item) {
    --di-hover-fill: transparent;
    --row-transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      color var(--vu-duration-instant) var(--vu-ease-linear) var(--di-flip),
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  [part="body-scroll"][data-gliding] ::slotted(vu-dropdown-item:hover) {
    --di-flip: var(--glide-flip-in);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="trigger"],
    [part="body"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="body"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }
  }

  ${forcedColorsFocusRing('[part="body"]:focus-visible')}

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) [part="trigger"] {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    [part="body"] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }

    :host([disabled]) [part="trigger"] {
      opacity: 1;
      forced-color-adjust: none;
    }
  }
`;
