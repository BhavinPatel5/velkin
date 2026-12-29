import { css } from "lit";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { loaderTokens } from "../internals/styles/loader.css.js";

/*
 * The activity indicator: eight spokes on the indicator scale shared with the progress
 * ring and the carousel loader (`--vu-indicator-size-*`), period `--vu-duration-spin`.
 * Reduced motion: no infinite animation; the glyph settles static. Forced colours: Highlight.
 */
export const spinnerStyles = css`
  ${loaderTokens}
  ${drawnMarkStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    /* Accent by default; set 'color' on the element to change it (vu-button / vu-chip pass
       their label colour this way). */
    color: var(--vu-color-accent);
    -webkit-tap-highlight-color: transparent;

    --spinner-speed: var(--vu-duration-spin);
    --spinner-size: var(--vu-indicator-size-md);
    --spinner-thickness: max(var(--vu-border-width-emphasis), calc(var(--spinner-size) / 8));

    /* Size presets (or a consumer --spinner-size) feed the shared loader scale. */
    --loader-size: var(--spinner-size);
    --loader-stroke: var(--spinner-thickness);
    --loader-spin-period: var(--spinner-speed);
  }

  /* Visually hidden loading text inside the role="status" live region. */
  .live-text {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  :host([size="sm"]) {
    --spinner-size: var(--vu-indicator-size-sm);
    --loader-size: var(--spinner-size);
  }

  :host([size="md"]) {
    --spinner-size: var(--vu-indicator-size-md);
  }

  :host([size="lg"]) {
    --spinner-size: var(--vu-indicator-size-lg);
    --loader-size: var(--spinner-size);
  }

  [part="spinner"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* In-parent overlay: a light veil of the surface colour (content stays faintly visible, as with
     the in-place loading), clipped to the parent's corners; above the parent's raised content,
     below app chrome. Fullscreen keeps the modal backdrop. */
  :host([overlay]) {
    border-radius: inherit;
  }
  :host([overlay]) [part="spinner"] {
    border-radius: inherit;
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    z-index: var(--vu-z-sticky);
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: color-mix(in oklab, var(--vu-color-surface) 72%, transparent);
  }

  :host([fullscreen]) [part="spinner"] {
    position: fixed;
    inset: 0;
    inline-size: 100vw;
    block-size: 100vh;
    z-index: var(--vu-z-overlay);
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--vu-color-backdrop);
  }

  :host([backdropblur]) [part="spinner"] {
    backdrop-filter: var(--vu-overlay-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-overlay-backdrop-filter);
  }

  /* Activity indicator: a ring that fades out behind its bright end. */
  [part="arc"] {
    position: relative;
    box-sizing: border-box;
    inline-size: var(--spinner-size);
    block-size: var(--spinner-size);
    border-radius: var(--vu-radius-full);
    background: conic-gradient(transparent 20%, currentColor);
    mask: radial-gradient(
      farthest-side,
      transparent calc(100% - var(--spinner-thickness) - 0.5px),
      black calc(100% - var(--spinner-thickness))
    );
    animation: spinner-spin var(--loader-spin-period) var(--vu-ease-linear) infinite;
  }

  @keyframes spinner-spin {
    to {
      rotate: 360deg;
    }
  }

  :host([paused]) [part="arc"] {
    animation-play-state: paused;
  }

  /* Finished: the ring stops and fades while the tick or cross draws in their place. */
  :host([result="success"]) {
    color: var(--vu-color-success-text);
  }
  :host([result="error"]) {
    color: var(--vu-color-danger-text);
  }
  [part="arc"] {
    transition: opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
  }
  :host([result]:not([result=""])) [part="arc"] {
    animation-play-state: paused;
    opacity: 0;
  }
  [part="result"] {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: var(--spinner-size);
  }

  /* No infinite animation under reduced motion: the ring is a static glyph. */
  @media (prefers-reduced-motion: reduce) {
    [part="arc"] {
      animation: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([backdropblur]) [part="spinner"] {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (prefers-contrast: more) {
    :host([overlay]) [part="spinner"],
    :host([fullscreen]) [part="spinner"] {
      box-shadow: inset 0 0 0 var(--vu-border-width-emphasis) CanvasText;
    }
  }

  @media (forced-colors: active) {
    :host([overlay]) [part="spinner"],
    :host([fullscreen]) [part="spinner"] {
      background: Canvas;
      box-shadow: inset 0 0 0 1px CanvasText;
    }

    [part="result"] {
      color: CanvasText;
    }

    [part="arc"] {
      forced-color-adjust: none;
      background: conic-gradient(transparent 20%, Highlight);
    }
  }
`;
