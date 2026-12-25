import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Windows High Contrast / `forced-colors: active` recipes.
 *
 * In forced colours the UA drops author `background-color` (to Canvas) and every `box-shadow`,
 * but keeps borders and outlines (recoloured). So:
 * - selection drawn only as a fill needs `Highlight` / `HighlightText` with
 *   `forced-color-adjust: none`;
 * - indicators and connectors drawn with `background` alone either opt out with a system colour
 *   (`forcedColorsIndicator`) or repaint as a border (`forcedColorsConnector`);
 * - box-shadow focus rings need an outline twin.
 *
 * All selectors are static author strings (never user input) and are emitted as-is, so full
 * state selectors (`:host([selected]) [part="row"]`) and lists both work.
 */

/** Selected / current items: system Highlight pair, opted out of forced recolouring. */
export function forcedColorsSelected(selector: string): CSSResult {
  return css`
    @media (forced-colors: active) {
      ${unsafeCSS(selector)} {
        forced-color-adjust: none;
        background-color: Highlight;
        color: HighlightText;
        border-color: Highlight;
      }
    }
  `;
}

/**
 * Indicators (underline, pill, dot, drop line) and connectors drawn with `background`:
 * repaint in a system colour (`Highlight` for current / selected, `CanvasText` for neutral,
 * `GrayText` for upcoming). Opting out of forced recolouring keeps the fill; any border the
 * element already has follows the same colour.
 */
export function forcedColorsIndicator(selector: string, color = "Highlight"): CSSResult {
  return css`
    @media (forced-colors: active) {
      ${unsafeCSS(selector)} {
        forced-color-adjust: none;
        background: ${unsafeCSS(color)};
        border-color: ${unsafeCSS(color)};
      }
    }
  `;
}

/**
 * Connectors / rails / tracks that are only a filled box: draw them as a border so they survive
 * forced colours without opting out (e.g. a 1px step connector → `border-block-start`).
 * `edge` is the logical border side that carries the line.
 */
export function forcedColorsConnector(
  selector: string,
  edge: "block-start" | "inline-start" = "block-start",
): CSSResult {
  return css`
    @media (forced-colors: active) {
      ${unsafeCSS(selector)} {
        background: none;
        border-${unsafeCSS(edge)}: var(--vu-border-width-emphasis) solid CanvasText;
      }
    }
  `;
}

/**
 * Box-shadow focus rings vanish in forced colours: add an outline that survives.
 * `selector` is the focus selector itself (e.g. `[part="row"]:focus-visible`).
 */
export function forcedColorsFocusRing(selector: string, offset = "2px"): CSSResult {
  return css`
    @media (forced-colors: active) {
      ${unsafeCSS(selector)} {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: ${unsafeCSS(offset)};
        box-shadow: none;
      }
    }
  `;
}

/**
 * Icons painted with an author `fill` / `color` (not `currentColor`) disappear on a forced
 * Canvas. Pin them to the system text colour; disabled icons use `GrayText`.
 */
export function forcedColorsIcon(selector: string, disabledSelector?: string): CSSResult {
  const disabled = disabledSelector
    ? css`
        ${unsafeCSS(disabledSelector)} {
          color: GrayText;
          fill: GrayText;
        }
      `
    : css``;
  return css`
    @media (forced-colors: active) {
      ${unsafeCSS(selector)} {
        color: CanvasText;
        fill: currentColor;
        stroke: currentColor;
      }

      ${disabled}
    }
  `;
}
