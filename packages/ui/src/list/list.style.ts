import { css } from "lit";
import { surfaceToneInteractionHost } from "../internals/styles/surface-tone-interaction.css.js";
import {
  glassSurfaceHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { menuGlide } from "../internals/styles/menu-glide.css.js";

export const listStyles = css`
  ${surfaceToneInteractionHost}
  ${glassSurfaceHost}
  ${glassReducedTransparency}

  :host {
    display: block;
    width: 100%;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    box-sizing: border-box;
  }

  ${menuGlide}
  /* Over the surface and under the rows, which stay unpositioned. */
  .row-glide {
    z-index: -1;
    border-radius: 0;
  }
  [part="base"][data-gliding] ::slotted(vu-listitem) {
    --row-hover-bg: transparent;
  }

  [part="base"] {
    position: relative;
    isolation: isolate;
    display: block;
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    /* Same resting elevation as the other bordered panels (accordion solid, card). */
    box-shadow: var(--vu-shadow-surface);
    /* Clip corners on the shell; clip-margin keeps listitem focus rings visible. */
    overflow: clip;
    overflow-clip-margin: var(--vu-space-1-5);
    background: color-mix(
      in oklab,
      var(--list-surface-bg, var(--host-surface-bg, var(--vu-color-surface)))
        var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--vu-color-surface-foreground);
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
  }

  /* Same two-tone token ring as rows, cards and accordion headers. */
  [part="base"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring), var(--vu-shadow-surface);
  }

  ::slotted(vu-listitem[data-subheader]:first-child) [part="subheader"] {
    border-start-start-radius: var(--vu-radius-surface);
    border-start-end-radius: var(--vu-radius-surface);
  }

  @media (prefers-contrast: more) {
    [part="base"] {
      border-width: var(--vu-border-width-emphasis);
    }

    [part="base"]:focus-visible {
      box-shadow: none;
      outline: calc(var(--vu-border-width-emphasis) * 2) solid var(--vu-color-focus);
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="base"] {
      background: var(--list-surface-bg, var(--host-surface-bg, var(--vu-color-surface)));
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      forced-color-adjust: none;
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }

    [part="base"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-space-half);
    }
  }
`;
