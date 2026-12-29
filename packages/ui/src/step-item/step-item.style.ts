import { css } from "lit";
import { stepsSharedStyles } from "../steps/steps.style.js";
import { directionHost } from "../internals/styles/direction.css.js";
import {
  stepsVerticalPanelBorderStyles,
  stepsVerticalPanelStyles,
  stepsVerticalRailStyles,
} from "../steps/steps.vertical.style.js";

export const stepItemStyles = css`
  ${directionHost}

  :host {
    display: block;
    color: inherit;
    font: inherit;
  }

  ${stepsSharedStyles}

  /*
   * Layout keys off the reflected orientation / labelplacement relays from
   * vu-steps (:host-context() is unsupported in Firefox and Safari).
   */
  /*
   * Horizontal: the host generates no box. Header, connector and panel become
   * items of the parent vu-steps grid (row 1: headers + connectors, row 2: panels
   * spanning every column), so panel content never leaves this element's light DOM.
   */
  :host([orientation="horizontal"]) {
    display: contents;
  }

  :host([orientation="horizontal"]) .v-header,
  :host([orientation="horizontal"]) .connector {
    grid-row: 1;
  }

  /* Width comes from the parent grid column (narrowed via --steps-connector-min). */
  :host([orientation="horizontal"]) .connector {
    min-inline-size: 0;
  }

  :host([orientation="horizontal"]) .h-panel {
    display: none;
    grid-row: 2;
    grid-column: 1 / -1;
    align-self: start;
    box-sizing: border-box;
    min-inline-size: 0;
    padding: var(--vu-space-3) 0;
  }

  :host([orientation="horizontal"]) .h-panel.is-active,
  :host([orientation="horizontal"]) .h-panel.is-leaving {
    display: block;
  }

  /* Active and leaving panels share the same grid cell, so they overlap while sliding. */
  :host([orientation="horizontal"]) .h-panel.is-active {
    z-index: 1;
    animation: steps-slide-in-right var(--steps-anim-ms, var(--vu-duration-normal))
      var(--steps-anim-ease, var(--vu-ease-out-cubic)) backwards;
  }

  :host([orientation="horizontal"]) .h-panel.is-leaving {
    z-index: 0;
    pointer-events: none;
    animation: steps-slide-out-left var(--steps-anim-ms, var(--vu-duration-normal))
      var(--steps-anim-ease, var(--vu-ease-out-cubic)) both;
  }

  :host([orientation="horizontal"]) .h-panel.is-active.dir-back {
    animation-name: steps-slide-in-left;
  }

  :host([orientation="horizontal"]) .h-panel.is-leaving.dir-back {
    animation-name: steps-slide-out-right;
  }

  @keyframes steps-slide-in-right {
    from {
      transform: translateX(calc(var(--vu-dir, 1) * var(--vu-space-3)));
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes steps-slide-out-left {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(calc(-1 * var(--vu-dir, 1) * var(--vu-space-3)));
      opacity: 0;
    }
  }

  @keyframes steps-slide-in-left {
    from {
      transform: translateX(calc(-1 * var(--vu-dir, 1) * var(--vu-space-3)));
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes steps-slide-out-right {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(calc(var(--vu-dir, 1) * var(--vu-space-3)));
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([orientation="horizontal"]) .h-panel {
      animation: none !important;
    }
  }

  :host([orientation="vertical"]) {
    display: block;
    width: 100%;
    position: relative;
    overflow: visible;
    margin-bottom: var(--steps-gap, var(--vu-space-3));
    ${stepsVerticalPanelStyles}
  }

  :host([orientation="vertical"]) .v-header {
    position: relative;
  }

  :host([orientation="vertical"]) .step-btn {
    align-items: flex-start;
  }

  /* The first line is as tall as the number's circle, so both share one centre. */
  :host([orientation="vertical"]) .label {
    line-height: var(--steps-node-size);
  }

  :host([orientation="vertical"][last]) {
    margin-bottom: 0;
  }

  ${stepsVerticalPanelBorderStyles(':host([orientation="vertical"])')}
  ${stepsVerticalRailStyles(':host([orientation="vertical"])')}
`;
