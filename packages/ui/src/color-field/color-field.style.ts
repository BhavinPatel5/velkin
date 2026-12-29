import { css, unsafeCSS } from "lit";
import { textFieldLayoutStyles } from "../internals/form/text-field-layout.style.js";
import {
  CHECKERBOARD_BACKGROUND,
  CHECKERBOARD_POSITION,
  CHECKERBOARD_SIZE,
} from "../internals/utils/color-conversion.js";

export const colorFieldStyles = css`
  ${textFieldLayoutStyles}

  :host {
    --color-field-swatch-size: 1rem;
    --color-field-swatch-radius: var(--vu-radius-full);
    inline-size: 12.5rem;
  }
  :host([size="sm"]) {
    --color-field-swatch-size: 0.875rem;
  }
  :host([size="lg"]) {
    --color-field-swatch-size: 1.25rem;
  }
  :host([channel]) {
    inline-size: 6rem;
  }
  :host([block]) {
    inline-size: 100%;
  }

  .container > input {
    font-variant-numeric: tabular-nums;
  }

  /* A color that cannot be read marks the field on its own, without showErrors. */
  .container.bad {
    --field-shell-border-color: var(--field-shell-invalid-border-color);
    --field-shell-border-color-hover: var(--field-shell-invalid-border-color);
    --field-shell-border-color-focus: var(--field-shell-invalid-border-color);
    --field-shell-focus-ring: var(--field-invalid-focus-ring);
  }

  .swatch {
    position: relative;
    flex: none;
    inline-size: var(--color-field-swatch-size);
    block-size: var(--color-field-swatch-size);
    border-radius: var(--color-field-swatch-radius);
    overflow: hidden;
    background-image: ${unsafeCSS(CHECKERBOARD_BACKGROUND)};
    background-position: ${unsafeCSS(CHECKERBOARD_POSITION)};
    background-size: ${unsafeCSS(CHECKERBOARD_SIZE)};
    forced-color-adjust: none;
  }
  .swatch::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--_swatch, transparent);
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
    /* White on white still shows an edge. */
    box-shadow: inset 0 0 0 var(--vu-border-width)
      color-mix(in oklab, var(--vu-color-foreground) 24%, transparent);
  }
  @media (prefers-reduced-motion: reduce) {
    .swatch::after {
      transition-duration: var(--vu-duration-instant);
    }
  }
  /* No color yet: an empty box with the usual strike-through. */
  .swatch.empty {
    background-image: linear-gradient(
      to top right,
      transparent calc(50% - 0.75px),
      var(--vu-color-danger) calc(50% - 0.75px) calc(50% + 0.75px),
      transparent calc(50% + 0.75px)
    );
    background-position: 0 0;
    background-size: auto;
  }

  .unit {
    flex: none;
    color: var(--vu-color-muted);
  }
`;
