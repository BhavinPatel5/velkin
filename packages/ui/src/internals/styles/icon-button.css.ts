import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Small icon-only actions inside other controls: field clear / reveal / chevron / stepper,
 * chip remove, dialog + alert close, toolbar tools, carousel arrows.
 *
 * The visual may be smaller than 24px; a `::before` hit box always reaches `--vu-target-min`
 * (WCAG 2.5.8). Tints are currentColor-relative, so the button reads on any surface.
 */
export const iconButtonTokens = css`
  :host {
    --icon-button-size: var(--vu-target-min);
    --icon-button-icon-size: var(--vu-font-size-md);
    --icon-button-radius: var(--vu-radius-full);
    --icon-button-fg: currentColor;
    --icon-button-hover-bg: var(--vu-color-hover-tint);
    --icon-button-active-bg: var(--vu-color-active-tint);
    --icon-button-press-scale: 0.96;
    --icon-button-focus-ring: var(--vu-focus-ring);
    --icon-button-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
`;

export interface IconButtonOptions {
  /** Full disabled selector. Default `<button>:is(:disabled, [aria-disabled="true"])`. */
  disabled?: string;
}

/** Invisible `::before` hit box that reaches `--vu-target-min`; `button` must be positioned. */
export function targetHitBox(button: string): CSSResult {
  return css`
    ${unsafeCSS(`:is(${button})`)}::before {
      content: "";
      position: absolute;
      inset: min(0px, calc((100% - var(--vu-target-min)) / 2));
      border-radius: inherit;
    }
  `;
}

/** Icon button rules for `button` (static selector list of element selectors). */
export function iconButton(button: string, options: IconButtonOptions = {}): CSSResult {
  const b = `:is(${button})`;
  const btn = unsafeCSS(b);
  const disabled = unsafeCSS(options.disabled ?? `${b}:is(:disabled, [aria-disabled="true"])`);
  return css`
    ${btn} {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      inline-size: var(--icon-button-size);
      block-size: var(--icon-button-size);
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: var(--icon-button-radius);
      background: transparent;
      color: var(--icon-button-fg);
      font: inherit;
      cursor: pointer;
      transition: var(--icon-button-transition);
    }

    /* Hit box: expands to --vu-target-min when the visual is smaller; no-op otherwise. */
    ${targetHitBox(button)}

    ${btn} :is(vu-icon, svg),
    ${btn} ::slotted(vu-icon) {
      font-size: var(--icon-button-icon-size);
      inline-size: 1em;
      block-size: 1em;
      flex: none;
    }

    @media (hover: hover) {
      ${btn}:hover {
        background-color: var(--icon-button-hover-bg);
      }
    }

    ${btn}:active {
      background-color: var(--icon-button-active-bg);
      scale: var(--icon-button-press-scale);
    }

    ${btn}:focus-visible {
      outline: none;
      box-shadow: var(--icon-button-focus-ring);
    }

    ${disabled} {
      background-color: transparent;
      scale: none;
      opacity: var(--vu-opacity-disabled-control);
      cursor: var(--vu-cursor-disabled, not-allowed);
    }

    @media (prefers-reduced-motion: reduce) {
      ${btn} {
        transition-duration: var(--vu-duration-instant);
      }

      ${btn}:active {
        scale: none;
      }
    }

    @media (forced-colors: active) {
      ${btn} {
        color: ButtonText;
      }

      ${btn}:focus-visible {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-border-width);
        box-shadow: none;
      }

      ${btn}:hover {
        outline: var(--vu-border-width) solid ButtonText;
      }

      ${disabled} {
        color: GrayText;
      }
    }
  `;
}
