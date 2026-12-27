import { css } from "lit";

/**
 * Styles for `RollingText`. The cells take no width and start where the text starts, so the
 * real text keeps the layout while its paint is off; put `?data-rolling` on its element.
 */
export const digitStyles = css`
  .digits {
    display: inline-flex;
    inline-size: 0;
    /* Digits read left to right in every page direction. */
    direction: ltr;
    white-space: pre;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
    user-select: none;
    /* Hides the strip above and below the line, not beside it. */
    clip-path: inset(0 -100vw);
    -webkit-text-fill-color: currentColor;
  }
  .digit {
    position: relative;
    display: inline-block;
    flex: none;
  }
  [data-rolling] {
    -webkit-text-fill-color: transparent;
  }
  @media (forced-colors: active) {
    .digits {
      display: none;
    }
    [data-rolling] {
      -webkit-text-fill-color: currentColor;
    }
  }
`;
