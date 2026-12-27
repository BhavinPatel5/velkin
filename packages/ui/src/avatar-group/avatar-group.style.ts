import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";

export const avatarGroupStyles = css`
  ${controlSizeMetricsTokens}

  :host {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    box-sizing: border-box;

    /* Default ring gap matches page bg; override when the group sits on another surface. */
    --avatar-bordered-gap-color: var(--vu-color-background);

    /* Overlap scales with size at one fixed density (16%). 25% was tried and clips the initials /
       "+N" of the tucked-behind disc ("+39" read "39"). Same size source as vu-avatar
       (--vu-csm-action-min-block-size, which follows the host [size]). */
    --_ag-size: var(--vu-csm-action-min-block-size);
    --_ag-density: 0.16;
    --avatar-group-overlap: calc(var(--_ag-size) * var(--_ag-density) * -1);
  }

  [part="group"] {
    display: contents;
  }

  /* Avatar stack: each disc is cut out of the one beneath by a single page-coloured stroke
     — no tinted outer ring and no gap, so the overlap never hides more than a sliver of initials. */
  ::slotted(vu-avatar),
  [part="overflow"] {
    --avatar-ring: var(--avatar-bordered-gap-color);
    --avatar-ring-offset: 0px;
  }

  ::slotted(vu-avatar:not(:first-child)),
  ::slotted([slot="overflow"]),
  [part="overflow"] {
    margin-inline-start: var(--avatar-group-overlap);
  }

  ::slotted([slot="overflow"]),
  [part="overflow"] {
    position: relative;
    z-index: var(--avatar-group-overflow-z, 0);
  }

  /* Hover opens the row, transform only (see avatar-group-motion.ts); it closes faster. */
  ::slotted(vu-avatar),
  ::slotted([slot="overflow"]),
  [part="overflow"] {
    transition:
      translate var(--vu-duration-exit) var(--vu-ease-in-out-cubic),
      scale var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
  }
  [data-fan="open"] ::slotted(vu-avatar),
  [data-fan="open"] ::slotted([slot="overflow"]),
  [data-fan="open"] [part="overflow"] {
    transition-duration: var(--vu-duration-slow);
    transition-timing-function: var(--vu-ease-pop);
  }
  /* Keyboard focus */
  [data-fan="instant"] ::slotted(vu-avatar),
  [data-fan="instant"] ::slotted([slot="overflow"]),
  [data-fan="instant"] [part="overflow"] {
    transition: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="group"] ::slotted(vu-avatar),
    [part="group"] ::slotted([slot="overflow"]),
    [part="group"] [part="overflow"] {
      transition: none;
    }
  }

  ::slotted([hidden]) {
    display: none !important;
  }

  @media (prefers-contrast: more) {
    ::slotted(vu-avatar),
    [part="overflow"] {
      outline: var(--vu-border-width-emphasis) solid transparent;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) ::slotted(vu-avatar),
    :host([disabled]) [part="overflow"] {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    ::slotted(vu-avatar),
    [part="overflow"] {
      forced-color-adjust: auto;
    }
  }
`;
