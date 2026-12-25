import { css } from "lit";
import { loaderTokens, skeletonPulse } from "../internals/styles/loader.css.js";

/*
 * The host is a transparent layout box: only [part="root"] paints, so the resolved
 * width / height and the variant radius are the visible shape.
 * The calm opacity pulse comes from the shared loader module (idle period
 * `--vu-duration-pulse`, flat fill under reduced motion, GrayText in forced colours).
 */
export const skeletonStyles = css`
  ${loaderTokens}

  :host {
    display: block;
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;

    /* Fill scale: placeholders read on the grey page, white cards and glass alike. */
    --skel-bg: var(--vu-color-fill-secondary);
    --skel-pulse-speed: var(--vu-duration-pulse);

    --loader-skeleton-bg: var(--skel-bg);
  }

  /* One step stronger in dark mode, or the pulse fades into a black page. */
  @supports (color: light-dark(red, red)) {
    :host {
      --skel-bg: light-dark(var(--vu-color-fill-secondary), var(--vu-color-fill));
    }
  }

  :host([inline]) {
    display: inline-block;
    vertical-align: middle;
  }

  [part="root"] {
    display: block;
    box-sizing: border-box;
    max-inline-size: 100%;
    position: relative;
    overflow: hidden;
    background-color: var(--loader-skeleton-bg);
  }

  [part="root"].pulse {
    --loader-pulse-period: var(--skel-pulse-speed);
  }

  ${skeletonPulse('[part="root"].pulse')}

  @media (prefers-reduced-transparency: reduce) {
    [part="root"].pulse {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    /* animation="none" is not covered by the loader recipes. */
    [part="root"] {
      forced-color-adjust: none;
      background-color: GrayText;
    }
  }
`;
