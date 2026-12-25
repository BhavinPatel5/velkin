import { css, unsafeCSS, type CSSResult } from "lit";

const INTERACTIVE = ":host(:not([disabled]):not([readonly]))";

/**
 * Card look for `vu-radio` / `vu-checkbox` (`variant="card"`): the wrapper is painted like a
 * selectable `vu-card`, and the label's hit box covers all of it. Goes after `selectionToggle`.
 * `control` is the label that holds the box or ring (static author string).
 */
export function selectionCard(control: string): CSSResult {
  const label = unsafeCSS(control);
  const interactive = unsafeCSS(INTERACTIVE);
  return css`
    :host {
      --selection-card-pad: var(--vu-space-3-5);
      --selection-card-radius: var(--vu-radius-surface);
      --selection-card-ring:
        0 0 0 var(--vu-border-width-emphasis) var(--vu-color-accent),
        0 0 0 calc(var(--vu-border-width-emphasis) + var(--vu-border-width))
          color-mix(in oklab, var(--vu-color-accent) 35%, transparent);
    }
    :host([size="sm"]) {
      --selection-card-pad: var(--vu-space-2-5);
    }
    :host([size="lg"]) {
      --selection-card-pad: var(--vu-space-5);
    }

    .card {
      block-size: 100%;
      --toggle-hint-indent: 0px;
      /* The card carries the focus ring. */
      --toggle-focus-ring: none;
    }

    .card [part="wrapper"] {
      display: grid;
      flex: 1 1 auto;
      grid-template-columns: auto minmax(0, 1fr);
      align-content: start;
      align-items: start;
      gap: 0;
      box-sizing: border-box;
      min-inline-size: 0;
      padding: var(--selection-card-pad);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--selection-card-radius);
      background: var(--vu-color-surface);
      color: var(--vu-color-surface-foreground);
      box-shadow: var(--vu-shadow-surface);
      transition:
        box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
        border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
        translate var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    /* Text first, the box or ring at the far end of its first line. */
    .card ${label} {
      position: static;
      display: flex;
      flex-direction: row-reverse;
      justify-content: space-between;
      grid-column: 2;
      min-inline-size: 0;
      font-weight: var(--vu-font-weight-medium);
      overflow-wrap: anywhere;
    }
    .card ${label}::before {
      inset: calc(-1 * var(--vu-border-width));
      inline-size: auto;
      block-size: auto;
      translate: none;
      border-radius: inherit;
    }

    .card [part="icon"] {
      display: inline-flex;
      grid-column: 1;
      grid-row: 1 / span 2;
      align-items: center;
      min-block-size: calc(var(--vu-line-height-snug) * 1em);
      color: var(--vu-color-muted);
      /* Presses go to the label underneath. */
      pointer-events: none;
    }
    /* The gap belongs to the content, so an empty icon slot takes no room. */
    .card [part="icon"] vu-icon,
    .card [part="icon"] ::slotted(*) {
      margin-inline-end: var(--vu-space-2-5);
    }
    .card [part="icon"] vu-icon,
    .card [part="icon"] ::slotted(vu-icon) {
      font-size: 1.25em;
    }

    .card [part="description"] {
      grid-column: 2;
      min-inline-size: 0;
      margin-block-start: var(--vu-space-half);
      font-size: var(--vu-font-size-sm);
      overflow-wrap: anywhere;
    }
    :host([size="sm"]) .card [part="description"] {
      font-size: var(--vu-font-size-xs);
    }

    @media (hover: hover) {
      ${interactive} .card [part="wrapper"]:hover {
        box-shadow: var(--vu-shadow-2);
        translate: 0 -1px;
      }
    }

    :host([checked]) .card [part="wrapper"] {
      border-color: transparent;
      box-shadow: var(--selection-card-ring);
    }
    :host([checked]) .card [part="icon"] {
      color: var(--vu-color-accent-text);
    }
    :host([checked]:not([disabled]):not([readonly])) .card [part="wrapper"]:hover {
      translate: none;
    }

    ${interactive} .card [part="wrapper"]:active:active {
      translate: 0 1px;
    }

    :host([validationactive][showerrors]:is(:invalid, [invalid])) .card [part="wrapper"] {
      border-color: var(--vu-color-danger);
    }

    .card [part="wrapper"]:has(input:focus-visible) {
      box-shadow: var(--vu-focus-ring), var(--vu-shadow-surface);
    }
    :host([checked]) .card [part="wrapper"]:has(input:focus-visible) {
      box-shadow: var(--vu-focus-ring), var(--selection-card-ring);
    }

    @media (prefers-reduced-motion: reduce) {
      .card [part="wrapper"] {
        transition: none;
      }
      ${interactive} .card [part="wrapper"]:is(:hover, :active) {
        translate: none;
      }
    }

    @media (prefers-contrast: more) {
      .card [part="wrapper"] {
        border-color: var(--vu-color-control-border);
      }
      .card [part="wrapper"]:has(input:focus-visible) {
        outline: var(--vu-border-width-emphasis) solid var(--vu-color-foreground);
        outline-offset: var(--vu-space-half);
      }
    }

    @media (forced-colors: active) {
      .card [part="wrapper"] {
        border-color: CanvasText;
      }
      :host([checked]) .card [part="wrapper"] {
        border-color: Highlight;
        outline: var(--vu-border-width) solid Highlight;
      }
      .card [part="wrapper"]:has(input:focus-visible) {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-space-half);
      }
      :host([disabled]) .card [part="wrapper"] {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;
}
