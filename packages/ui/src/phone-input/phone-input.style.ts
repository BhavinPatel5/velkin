import { css } from "lit";
import { textFieldLayoutStyles } from "../internals/form/text-field-layout.style.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import {
  menuPanelInnerClip,
  menuPanelItemCorners,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

export const phoneInputStyles = css`
  ${overlaySurfaceGuard}
  ${textFieldLayoutStyles}
  ${directionHost}
  ${overlaySurfaceTokens}

  :host {
    inline-size: 17rem;
    --phone-input-panel-inline-size: 18rem;
    --phone-input-panel-max-height: calc(var(--vu-spacing) * 64);

    ${menuOverlayCohesionHost}
    --menu-panel-radius: var(--menu-overlay-radius);
    --menu-panel-pad: var(--menu-overlay-pad);
    ${menuPanelRadiusTokens}
    --overlay-surface-bg: var(--menu-overlay-bg);
    --overlay-surface-fg: var(--menu-overlay-fg);
    --overlay-surface-border: var(--menu-overlay-border);
    --overlay-surface-shadow: var(--menu-overlay-shadow);
    --overlay-surface-radius: var(--menu-overlay-radius);
    --overlay-surface-pad: var(--menu-overlay-pad);
    --overlay-surface-backdrop-filter: var(--menu-overlay-backdrop-filter);
  }
  :host([block]) {
    inline-size: 100%;
  }
  ${menuOverlayCohesionSize}

  .container {
    padding-inline-start: 0;
  }
  .container > input {
    font-variant-numeric: tabular-nums;
  }

  .country {
    flex: none;
    align-self: stretch;
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    box-sizing: border-box;
    min-inline-size: var(--vu-target-min);
    margin: 0;
    padding-block: 0;
    padding-inline: var(--field-shell-px) var(--vu-space-1-5);
    border: 0;
    /* Follows the field's own corners at its start. */
    border-start-start-radius: calc(var(--field-shell-radius) - var(--vu-border-width));
    border-end-start-radius: calc(var(--field-shell-radius) - var(--vu-border-width));
    border-start-end-radius: var(--vu-radius-xs);
    border-end-end-radius: var(--vu-radius-xs);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    line-height: 1;
    transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  button.country {
    cursor: pointer;
  }
  button.country:disabled {
    cursor: inherit;
  }
  @media (hover: hover) {
    button.country:not(:disabled):hover {
      background: var(--vu-color-fill-secondary);
    }
  }
  .country[aria-expanded="true"] {
    background: var(--vu-color-fill);
  }
  .country:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }
  /* One ring at a time: the country button draws its own. */
  .container:has(.country:focus-visible) {
    --field-shell-focus-ring: none;
  }
  .country vu-icon {
    font-size: var(--vu-font-size-md);
  }

  /* The old flag shrinks away over the new one. */
  .flag-box {
    position: relative;
    display: inline-flex;
  }
  .flag {
    font-size: 1.2em;
    /* Emoji fonts, before a text font draws the two letters. */
    font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", var(--vu-font-sans);
  }
  .dial {
    direction: ltr;
    unicode-bidi: isolate;
    font-variant-numeric: tabular-nums;
  }

  ${overlaySurface(".panel")}

  .panel {
    position: fixed;
    inset: auto;
    left: var(--phone-input-anchor-left, 0);
    top: var(--phone-input-anchor-top, 0);
    inline-size: max(var(--phone-input-anchor-width, 0px), var(--phone-input-panel-inline-size));
    max-inline-size: calc(100vw - var(--vu-space-4));
    margin: 0;
    overflow: hidden;
    z-index: var(--vu-z-popover);
    font-size: var(--menu-overlay-row-font-size);
    line-height: var(--vu-line-height-snug);
  }

  .search {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding-inline: var(--menu-overlay-row-pad-inline);
    margin-block-end: var(--menu-overlay-pad);
    min-block-size: var(--vu-control-height-sm);
    border-radius: var(--menu-item-radius);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
  }
  .search input {
    flex: 1 1 auto;
    min-inline-size: 0;
    align-self: stretch;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--menu-overlay-fg);
    font: inherit;
  }
  .search input::placeholder {
    color: var(--vu-color-muted);
  }
  .search:focus-within {
    box-shadow: var(--vu-focus-ring-inset);
  }

  .list {
    position: relative;
    max-block-size: var(--phone-input-panel-max-height);
    overflow-y: auto;
    overscroll-behavior: contain;
    ${menuPanelInnerClip}
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    box-sizing: border-box;
    min-block-size: var(--menu-overlay-row-min-block-size);
    padding-block: var(--vu-space-1);
    padding-inline: var(--menu-overlay-row-pad-inline);
    cursor: pointer;
    ${menuPanelItemCorners}
  }
  .option .name {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .option .dial {
    color: var(--vu-color-muted);
  }
  .option vu-icon {
    flex: none;
    font-size: var(--vu-font-size-md);
  }
  /* One highlight at a time, as in the vu-combobox list: the row the keys or the pointer are on. */
  .option.active,
  .option.active .dial {
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
  }
  .divider {
    block-size: var(--vu-border-width);
    margin-block: var(--menu-overlay-pad);
    background: var(--vu-color-separator);
  }

  .no-results {
    padding: var(--vu-space-3) var(--menu-overlay-row-pad-inline);
    color: var(--vu-color-muted);
    text-align: center;
  }

  ${forcedColorsFocusRing(".country:focus-visible, .search:focus-within")}

  @media (prefers-reduced-motion: reduce) {
    .country {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (forced-colors: active) {
    .option.active,
    .option.active .dial {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
    .search {
      border: var(--vu-border-width) solid ButtonText;
    }
    .divider {
      background: CanvasText;
    }
  }
`;
