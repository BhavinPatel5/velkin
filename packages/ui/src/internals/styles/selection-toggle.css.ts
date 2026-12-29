import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Checkbox / radio / switch base: idle + checked + indeterminate hover matrix, press, glyph-in,
 * logical hint indent, invalid edge, forced colours and a 24px minimum hit area.
 *
 * Hosts set the accent trio (`--toggle-accent`, `--toggle-accent-hover`, `--toggle-accent-fg`)
 * from their `color` prop; everything else defaults to theme tokens.
 */
export const selectionToggleTokens = css`
  :host {
    --toggle-accent: var(--vu-color-accent);
    --toggle-accent-hover: var(--vu-color-accent-hover);
    --toggle-accent-fg: var(--vu-color-accent-foreground);
    --toggle-bg: var(--vu-color-field);
    --toggle-bg-hover: var(--vu-color-field-hover);
    /* Idle edge: the 3:1 control border. */
    --toggle-border-color: var(--vu-color-control-border);
    --toggle-border-color-hover: var(--toggle-border-color);
    --toggle-checked-bg: var(--toggle-accent);
    --toggle-checked-bg-hover: var(--toggle-accent-hover);
    --toggle-checked-bg-press: var(--toggle-accent-hover);
    --toggle-checked-border-color: var(--toggle-accent);
    /* Outline variants keep their intent edge on hover by overriding this alone. */
    --toggle-checked-border-color-hover: var(--toggle-checked-bg-hover);
    --toggle-checked-fg: var(--toggle-accent-fg);
    --toggle-invalid-border-color: var(--vu-color-danger);
    --toggle-press-scale: 0.96;
    /* One glyph-in duration for check, dash, radio dot and switch thumb. */
    --toggle-glyph-duration: var(--vu-duration-normal);
    /* Visual box / track inline size and the gap to the label; hint aligns to the label. */
    --toggle-size: var(--vu-space-4);
    --toggle-gap: var(--vu-space-2);
    --toggle-hint-indent: calc(var(--toggle-size) + var(--toggle-gap));
    --toggle-focus-ring: var(--vu-focus-ring);
    --toggle-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
`;

export interface SelectionToggleParts {
  /** Interactive wrapper that receives hover / press (`.cbx`, `.rdx`, `.swx`). */
  control: string;
  /** Painted box / ring / track inside `control` (`.box`, `.ring`, `.track`). */
  visual: string;
  /** Compound appended to `control` when checked. Default `.checked`. */
  checked?: string;
  /** Host attribute compound for mixed. Default `[indeterminate]`. Pass `""` to skip (radio, switch). */
  indeterminate?: string;
  /** Native input sibling before `control`. Default `input`. Focus = `input:focus-visible + control visual`. */
  input?: string;
  /** Glyph that animates in (`svg.checkmark`, `.ring::after`, `.thumb`). */
  glyph?: string;
  /** Hint / error block under the label; indented with logical padding. */
  hint?: string;
}

const INTERACTIVE = ":host(:not([disabled]):not([readonly]))";
const INVALID = ":host([validationactive][showerrors]:is(:invalid, [invalid]))";

/** State matrix for one toggle. All selectors are static author strings. */
export function selectionToggle(parts: SelectionToggleParts): CSSResult {
  const control = unsafeCSS(parts.control);
  const visual = unsafeCSS(parts.visual);
  const input = unsafeCSS(parts.input ?? "input");
  const checkedControl = `${parts.control}${parts.checked ?? ".checked"}`;
  const mixed = parts.indeterminate ?? "[indeterminate]";
  const onList = [`${checkedControl} ${parts.visual}`];
  const onHoverList = [`${INTERACTIVE} ${checkedControl}:hover ${parts.visual}`];
  if (mixed) {
    onList.push(`:host(${mixed}) ${parts.control} ${parts.visual}`);
    onHoverList.push(
      `:host(${mixed}:not([disabled]):not([readonly])) ${parts.control}:hover ${parts.visual}`,
    );
  }
  const on = unsafeCSS(onList.join(", "));
  const onHover = unsafeCSS(onHoverList.join(", "));
  const onPress = unsafeCSS(onHoverList.join(", ").replaceAll(":hover", ":active"));
  const glyph = parts.glyph
    ? css`
        ${control} ${unsafeCSS(parts.glyph)} {
          transition:
            opacity var(--toggle-glyph-duration) var(--vu-ease-out-cubic),
            scale var(--toggle-glyph-duration) var(--vu-ease-out-cubic),
            translate var(--toggle-glyph-duration) var(--vu-ease-out-cubic),
            transform var(--toggle-glyph-duration) var(--vu-ease-out-cubic);
        }
      `
    : css``;
  const hint = parts.hint
    ? css`
        ${unsafeCSS(parts.hint)} {
          padding-inline-start: var(--toggle-hint-indent);
        }
      `
    : css``;
  return css`
    ${control} {
      position: relative;
    }

    /* WCAG 2.5.8: 24px hit box centred on the control, even when the visual is 16px. */
    /* Physical centring on purpose: identical in LTR and RTL. */
    ${control}::before {
      content: "";
      position: absolute;
      inset: 50% auto auto 50%;
      inline-size: max(100%, var(--vu-target-min));
      block-size: max(100%, var(--vu-target-min));
      translate: -50% -50%;
    }

    ${visual} {
      box-sizing: border-box;
      background-color: var(--toggle-bg);
      border-color: var(--toggle-border-color);
      transition: var(--toggle-transition);
    }

    ${on} {
      background-color: var(--toggle-checked-bg);
      border-color: var(--toggle-checked-border-color);
      color: var(--toggle-checked-fg);
    }

    @media (hover: hover) {
      ${unsafeCSS(INTERACTIVE)} ${control}:hover ${visual} {
        background-color: var(--toggle-bg-hover);
        border-color: var(--toggle-border-color-hover);
      }

      ${onHover} {
        background-color: var(--toggle-checked-bg-hover);
        border-color: var(--toggle-checked-border-color-hover);
      }
    }

    ${unsafeCSS(INTERACTIVE)} ${control}:active ${visual} {
      scale: var(--toggle-press-scale);
    }
    ${onPress} {
      background-color: var(--toggle-checked-bg-press);
      border-color: var(--toggle-checked-bg-press);
    }

    ${input}:focus-visible + ${control} ${visual} {
      box-shadow: var(--toggle-focus-ring);
    }

    ${unsafeCSS(INVALID)} ${control} ${visual} {
      border-color: var(--toggle-invalid-border-color);
    }

    :host([disabled]) ${control} {
      cursor: var(--vu-cursor-disabled, not-allowed);
    }

    ${glyph}
    ${hint}

    @media (prefers-reduced-motion: reduce) {
      ${visual},
      ${control} ${visual} *,
      ${control} ${visual}::after {
        transition-duration: var(--vu-duration-instant);
      }

      ${unsafeCSS(INTERACTIVE)} ${control}:active ${visual} {
        scale: none;
      }
    }

    @media (prefers-contrast: more) {
      ${visual} {
        border-width: var(--vu-border-width-emphasis);
      }
    }

    @media (forced-colors: active) {
      ${visual} {
        border-color: ButtonText;
      }

      ${on} {
        forced-color-adjust: none;
        background-color: Highlight;
        border-color: Highlight;
        color: HighlightText;
      }

      ${input}:focus-visible + ${control} ${visual} {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-border-width-emphasis);
        box-shadow: none;
      }

      :host([disabled]) ${control} ${visual} {
        border-color: GrayText;
      }
    }
  `;
}
