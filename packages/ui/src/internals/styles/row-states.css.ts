import { css, unsafeCSS, type CSSResult } from "lit";
import { forcedColorsSelected } from "./forced-colors.css.js";

/**
 * Row state contract for list-like rows: list-item, dropdown-item / menu rows, tree rows,
 * data-table rows, data-iterator rows, accordion headers, listbox options.
 *
 * Paint is var-driven: state rules only rewrite `--row-*` on the row element, so selected + hover,
 * selected + focus and disabled + anything compose without specificity fights.
 * Hosts with a `[tone]` already expose `--surface-tone-hover` (surface-tone-interaction); rows use it.
 */
export const rowStateTokens = css`
  :host {
    --row-height: var(--vu-row-height-md);
    --row-bg: transparent;
    --row-fg: currentColor;
    --row-hover-bg: var(--surface-tone-hover, var(--vu-color-surface-hover));
    /* Press keeps the hover fill; rows that stand alone (menu, list, option) also shrink a little
       by raising this from 1. Table rows and full-width headers stay put. */
    --row-press-scale: 1;
    --row-selected-bg: var(--vu-color-accent-soft);
    --row-selected-fg: var(--vu-color-accent-soft-foreground);
    --row-selected-hover-bg: var(--vu-color-accent-soft-hover, var(--vu-color-accent-soft));
    --row-indicator-size: var(--vu-border-width-emphasis);
    --row-indicator-color: var(--vu-color-accent);
    /* Rows usually live in clipping scrollers: the ring is drawn inside. */
    --row-focus-ring: var(--vu-focus-ring-inset);
    --row-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      scale var(--vu-duration-press) var(--vu-ease-out-fluid);
  }

  :host([size="sm"]) {
    --row-height: var(--vu-row-height-sm);
  }

  :host([size="lg"]) {
    --row-height: var(--vu-row-height-lg);
  }
`;

export interface RowStateSelectors {
  /** Row element(s). */
  row: string;
  /** Full selected selector. Default: row with `aria-selected="true"` or a non-false `aria-current`. */
  selected?: string;
  /** Full disabled selector. Default: row with `aria-disabled="true"` or `:disabled`. */
  disabled?: string;
  /** Full focus selector. Default `<row>:focus-visible`. */
  focus?: string;
  /** Draw the inline-start selected indicator. Default `true`. */
  indicator?: boolean;
}

/** Row painting + state matrix. Selectors are static author strings. */
export function rowStates(selectors: RowStateSelectors): CSSResult {
  const r = `:is(${selectors.row})`;
  const row = unsafeCSS(r);
  const selectedSel =
    selectors.selected ??
    `${r}:is([aria-selected="true"], [aria-current]:not([aria-current="false"]))`;
  const disabledSel = selectors.disabled ?? `${r}:is([aria-disabled="true"], :disabled)`;
  const selected = unsafeCSS(selectedSel);
  const disabled = unsafeCSS(disabledSel);
  const focus = unsafeCSS(selectors.focus ?? `${r}:focus-visible`);
  const indicator =
    selectors.indicator === false
      ? css``
      : css`
          ${selected} {
            --row-indicator-shadow: inset calc(var(--vu-dir, 1) * var(--row-indicator-size)) 0 0 0
              var(--row-indicator-color);
          }
        `;
  return css`
    ${row} {
      box-sizing: border-box;
      min-block-size: var(--row-height);
      background-color: var(--row-bg);
      color: var(--row-fg);
      box-shadow:
        var(--row-indicator-shadow, 0 0 0 0 transparent),
        var(--row-focus-shadow, 0 0 0 0 transparent);
      transition: var(--row-transition);
    }

    @media (hover: hover) {
      ${row}:hover {
        background-color: var(--row-hover-bg);
      }
    }

    ${row}:active {
      background-color: var(--row-hover-bg);
      scale: var(--row-press-scale);
    }

    ${selected} {
      --row-bg: var(--row-selected-bg);
      --row-fg: var(--row-selected-fg);
      --row-hover-bg: var(--row-selected-hover-bg);
    }

    ${indicator}

    ${focus} {
      outline: none;
      --row-focus-shadow: var(--row-focus-ring);
    }

    ${disabled} {
      --row-hover-bg: var(--row-bg);
      --row-press-scale: 1;
      opacity: var(--vu-opacity-disabled-control);
      cursor: var(--vu-cursor-disabled, not-allowed);
    }

    @media (prefers-reduced-motion: reduce) {
      ${row} {
        transition-duration: var(--vu-duration-instant);
        --row-press-scale: 1;
      }
    }

    ${forcedColorsSelected(selectedSel)}

    @media (forced-colors: active) {
      /* A selected row is already filled with Highlight, so its ring needs the twin colour. */
      ${selected} {
        --row-forced-ring: HighlightText;
      }

      ${focus} {
        outline: var(--vu-border-width-emphasis) solid var(--row-forced-ring, Highlight);
        outline-offset: calc(-1 * var(--vu-border-width-emphasis));
      }

      ${disabled} {
        color: GrayText;
      }
    }
  `;
}
