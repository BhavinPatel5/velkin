import { css } from "lit";
import {
  surfaceToneChildRelay,
  surfaceToneInteractionHost,
} from "../internals/styles/surface-tone-interaction.css.js";
import {
  glassSurfaceHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";

export const accordionStyles = css`
  ${surfaceToneInteractionHost}
  ${surfaceToneChildRelay}
  ${glassSurfaceHost}
  ${glassReducedTransparency}
  ${controlSizeMetricsTokens}

  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    --acc-surface-bg: var(--vu-color-surface);
    --acc-surface-fg: var(--vu-color-surface-foreground);
    --host-surface-bg: var(--acc-surface-bg);
    color: var(--acc-surface-fg);

    /* One-line headers land on the row scale (28 / 36 / 44); touch keeps the 44px floor. */
    --acc-header-pad-block: var(--vu-space-1-5);
    /* Inline padding matches card / alert / list (14px at md) so stacked text edges align. */
    --acc-header-pad-inline: var(--vu-space-3-5);
    --acc-header-gap: var(--vu-space-3);
    --acc-title-font-size: var(--vu-csm-field-font-size);
    --acc-subtitle-font-size: var(--vu-font-size-xs);
    --acc-icon-size: var(--vu-csm-action-icon-size);
    /* Asymmetric body pad — start tight under header, end matches prior block pad. */
    --acc-body-pad-block-start: var(--vu-space-1);
    --acc-body-pad-block-end: var(--vu-space-3);
    --acc-body-pad-inline: var(--vu-space-3-5);
    --acc-body-font-size: var(--vu-csm-field-font-size);
  }

  :host([size="sm"]) {
    --acc-header-pad-block: var(--vu-space-1);
    --acc-header-pad-inline: var(--vu-space-2-5);
    --acc-header-gap: var(--vu-space-2);
    --acc-body-pad-block-start: var(--vu-space-half);
    --acc-body-pad-block-end: var(--vu-space-2);
    --acc-body-pad-inline: var(--vu-space-2-5);
  }

  :host([size="lg"]) {
    --acc-header-pad-block: var(--vu-space-2);
    --acc-header-pad-inline: var(--vu-space-5);
    --acc-header-gap: var(--vu-space-4);
    --acc-subtitle-font-size: var(--vu-font-size-sm);
    --acc-body-pad-block-start: var(--vu-space-2);
    --acc-body-pad-block-end: var(--vu-space-4);
    --acc-body-pad-inline: var(--vu-space-5);
    /* Body stays md at lg — denser copy than the title scale. */
    --acc-body-font-size: var(--vu-font-size-md);
  }

  /* Disabled is relayed to every item (each dims its own header and body); the host keeps
     pointer events so tooltips and wrappers still work (rule 20). */

  [part="group"] {
    display: flex;
    flex-direction: column;
    width: 100%;
    box-sizing: border-box;
    background: transparent;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* Row separators (solid + light): an hairline (one device pixel, a half-pixel box because
     borders under 1px round back up to 1px), inset from the leading edge like grouped lists. */
  :host {
    --acc-hairline: var(--vu-border-width);
    --acc-sep-inset: var(--vu-space-3-5);
  }
  @media (min-resolution: 2dppx) {
    :host {
      --acc-hairline: calc(var(--vu-border-width) / 2);
    }
  }
  @media (min-resolution: 3dppx) {
    :host {
      --acc-hairline: calc(var(--vu-border-width) / 3);
    }
  }
  /* The item draws the line itself (:host::after, logical insets so RTL needs nothing); the
     accordion only switches it on for every row but the last. */
  :host(:is([variant="light"], [variant="solid"]):not([flush]))
    ::slotted(vu-accordion-item:not(:last-child)) {
    --acc-item-separator: var(--vu-color-separator);
  }

  :host([variant="solid"]) [part="group"] {
    background: color-mix(
      in oklab,
      var(--acc-surface-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--acc-surface-fg);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    box-shadow: var(--vu-shadow-surface);
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
    overflow: hidden;
  }
  :host([variant="split"]) [part="group"] {
    gap: var(--vu-space-2);
    background: transparent;
  }
  :host([variant="split"]) ::slotted(vu-accordion-item) {
    background: color-mix(
      in oklab,
      var(--acc-surface-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--acc-surface-fg);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    box-shadow: var(--vu-shadow-surface);
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="group"] {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    :host {
      --acc-hairline: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([variant="solid"]) [part="group"],
    :host([variant="split"]) ::slotted(vu-accordion-item) {
      background: var(--acc-surface-bg);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    :host([variant="solid"]) [part="group"] {
      box-shadow: none;
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
    :host([variant="split"]) ::slotted(vu-accordion-item) {
      box-shadow: none;
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
    /* Painted separators may be dropped in forced colours: draw them as a CanvasText border. */
    :host(:is([variant="light"], [variant="solid"]):not([flush]))
      ::slotted(vu-accordion-item:not(:last-child)) {
      --acc-item-separator: transparent;
      border-block-end: var(--vu-border-width) solid CanvasText;
    }
  }
`;
