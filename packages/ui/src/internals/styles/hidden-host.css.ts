import { css } from "lit";

/**
 * Makes the `hidden` attribute work: a `display` on `:host` beats the one the browser sets for it.
 * `withComponentPresets` adds this to every component; add it yourself only to a host without that
 * decorator.
 */
export const hiddenHost = css`
  :host([hidden]) {
    display: none !important;
  }
`;
