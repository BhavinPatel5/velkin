import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Role E field shell — one border / radius / height / hover / focus / read-only / disabled /
 * invalid recipe for every text-like field (input, combobox, counter, date-field, OTP + serial
 * cells, text-editor, advanced-filter).
 *
 * Import `fieldShellTokens` once per host, then `fieldShell('<shell selector>')`.
 * Components tune the shell through `--field-shell-*` only; state rules write the private
 * `--field-shell-edge` so hover / focus / invalid never fight over specificity.
 */
export const fieldShellTokens = css`
  :host {
    --field-shell-bg: var(--fc-bg, var(--vu-color-field));
    --field-shell-fg: var(--fc-fg, var(--vu-color-field-foreground));
    --field-shell-radius: var(--fc-radius, var(--vu-control-radius-md));
    --field-shell-border-width: var(--vu-border-width);
    --field-shell-border-style: solid;
    /* No idle edge by default: the fill and the field shadow carry the shape. */
    --field-shell-border-color: var(--vu-color-field-border);
    /* Hover shades the fill a little; only a variant with a visible edge also moves the edge. */
    --field-shell-bg-hover: color-mix(in oklab, var(--field-shell-bg) 97%, var(--field-shell-fg));
    --field-shell-border-color-hover: var(--field-shell-border-color);
    --field-shell-border-color-focus: var(--vu-color-field-border-focus);
    /* Height is authoritative: one token per size, padding never adds to it. */
    --field-shell-block-size: var(--vu-csm-field-min-block-size, var(--vu-control-height-md));
    --field-shell-px: var(--vu-csm-field-px, var(--vu-space-2-5));
    --field-shell-gap: var(--vu-csm-field-gap, var(--vu-space-1-5));
    --field-shell-icon-size: var(--vu-csm-field-icon-size, var(--vu-font-size-lg));
    --field-shell-shadow: var(--vu-shadow-field);
    /* The ring sits on the field's own edge, without the gap other controls have. */
    --field-shell-focus-ring: 0 0 0 var(--vu-border-width-emphasis)
      var(--field-shell-ring-color, var(--vu-color-focus));
    /* Read-only reads as a filled, non-editable well: the fill carries it, the edge stays
       solid (a dashed edge is not an convention). */
    --field-shell-readonly-bg: var(--vu-color-fill-secondary);
    --field-shell-readonly-border-style: solid;
    --field-shell-invalid-border-color: var(--vu-color-danger);
    /* Invalid label / message / icon colour (4.5:1 in both modes). */
    --field-shell-invalid-fg: var(--vu-color-danger-text);
    --field-shell-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
`;

export interface FieldShellOptions {
  /** Read-only hides these affordances (chevron, clear, steppers). Static selector list. */
  affordances?: string;
  /** Text that turns `--field-shell-invalid-fg` while invalid (label, message, error icon). */
  invalidText?: string;
}

const INVALID = ":host([validationactive][showerrors]:is(:invalid, [invalid]))";

/**
 * Shell rules for `shell` (static selector list, e.g. `.container, [part="container"]`).
 * Multi-line variants opt out of the fixed height with
 * `--field-shell-block-size: auto; --field-shell-min-block-size: <height>`.
 */
export function fieldShell(shell: string, options: FieldShellOptions = {}): CSSResult {
  const s = unsafeCSS(`:is(${shell})`);
  const affordances = options.affordances
    ? css`
        :host([readonly]) :is(${unsafeCSS(options.affordances)}) {
          display: none;
        }
      `
    : css``;
  const invalidText = options.invalidText
    ? css`
        ${unsafeCSS(INVALID)} :is(${unsafeCSS(options.invalidText)}) {
          color: var(--field-shell-invalid-fg);
        }
      `
    : css``;
  return css`
    ${s} {
      box-sizing: border-box;
      align-items: center;
      gap: var(--field-shell-gap);
      block-size: var(--field-shell-block-size);
      min-block-size: var(--field-shell-min-block-size, var(--field-shell-block-size));
      padding-block: 0;
      background-color: var(--field-shell-bg);
      color: var(--field-shell-fg);
      border-width: var(--field-shell-border-width);
      border-style: var(--field-shell-border-style);
      border-color: var(--field-shell-edge, var(--field-shell-border-color));
      border-radius: var(--field-shell-radius);
      box-shadow: var(--field-shell-shadow);
      transition: var(--field-shell-transition);
    }

    /* Underline variant paints only the block-end edge; states still tint it. */
    :host([variant="underline"]) ${s} {
      border-color: transparent;
      border-block-end-color: var(--field-shell-edge, var(--field-shell-border-color));
      border-radius: 0;
      box-shadow: none;
    }

    @media (hover: hover) {
      ${s}:hover:not(:focus-within) {
        background-color: var(--field-shell-bg-hover);
        --field-shell-edge: var(--field-shell-border-color-hover);
      }
    }

    /* One focus model: the shell owns the ring; [open] reuses it. */
    ${s}:focus-within,
    :host([open]) ${s} {
      --field-shell-edge: transparent;
      box-shadow: var(--field-shell-focus-ring);
    }

    :host(:is([readonly], [disabled])) ${s} {
      --field-shell-bg-hover: var(--field-shell-bg);
    }
    :host([readonly]) ${s} {
      --field-shell-bg: var(--field-shell-readonly-bg);
      --field-shell-edge: var(--field-shell-border-color);
      border-style: var(--field-shell-readonly-border-style);
      cursor: text;
    }

    :host([disabled]) ${s} {
      --field-shell-edge: var(--field-shell-border-color);
      opacity: var(--vu-opacity-disabled-control);
      cursor: var(--vu-cursor-disabled, not-allowed);
      box-shadow: none;
    }

    ${unsafeCSS(INVALID)} ${s} {
      --field-shell-edge: var(--field-shell-invalid-border-color);
    }

    ${s} ::slotted(vu-icon),
    ${s} vu-icon {
      flex: none;
      font-size: var(--field-shell-icon-size);
    }

    ${affordances}
    ${invalidText}

    @media (prefers-reduced-motion: reduce) {
      ${s} {
        transition-duration: var(--vu-duration-instant);
      }
    }

    @media (forced-colors: active) {
      ${s} {
        border-color: FieldText;
      }

      ${s}:focus-within,
      :host([open]) ${s} {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-border-width);
        box-shadow: none;
      }

      :host([disabled]) ${s} {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;
}
