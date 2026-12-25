import { css } from "lit";

export const textShimmerStyles = css`
  :host {
    display: inline-block;
    position: relative;
    inline-size: fit-content;
    max-inline-size: 100%;
    /* Width of the moving highlight window. */
    --text-shimmer-spread: 4ch;
    --text-shimmer-duration: 1.8s;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="text"] {
    display: inline;
  }

  /* While shimmering, the readable layer is a quieter colour that still passes as text … */
  :host([active]) [part="text"] {
    color: color-mix(in oklab, currentColor 40%, var(--vu-color-muted));
  }

  /* … and a stronger copy shows through a window that sweeps across the glyphs. */
  [part="highlight"] {
    position: absolute;
    inset: 0;
    white-space: inherit;
    pointer-events: none;
    color: color-mix(in oklab, currentColor 60%, var(--vu-color-foreground));
    -webkit-mask-image: linear-gradient(
      90deg,
      transparent 0,
      #000 calc(50% - var(--text-shimmer-spread) / 4),
      #000 calc(50% + var(--text-shimmer-spread) / 4),
      transparent 100%
    );
    mask-image: linear-gradient(
      90deg,
      transparent 0,
      #000 calc(50% - var(--text-shimmer-spread) / 4),
      #000 calc(50% + var(--text-shimmer-spread) / 4),
      transparent 100%
    );
    -webkit-mask-size: calc(var(--text-shimmer-spread) * 2) 100%;
    mask-size: calc(var(--text-shimmer-spread) * 2) 100%;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    animation: text-shimmer var(--text-shimmer-duration) var(--vu-ease-linear) infinite;
  }

  :host(:dir(rtl)) [part="highlight"] {
    animation-direction: reverse;
  }

  @keyframes text-shimmer {
    from {
      -webkit-mask-position: calc(var(--text-shimmer-spread) * -2) 0;
      mask-position: calc(var(--text-shimmer-spread) * -2) 0;
    }
    to {
      -webkit-mask-position: calc(100% + var(--text-shimmer-spread) * 2) 0;
      mask-position: calc(100% + var(--text-shimmer-spread) * 2) 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([active]) [part="text"] {
      color: inherit;
    }

    [part="highlight"] {
      display: none;
    }
  }

  @media (forced-colors: active) {
    :host([active]) [part="text"] {
      color: CanvasText;
    }

    [part="highlight"] {
      display: none;
    }
  }
`;
