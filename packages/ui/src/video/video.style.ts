import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

/*
 * Media chrome sits on video frames, not on the theme background, so it uses one fixed
 * light-on-dark palette (the common video-player convention) declared once below instead of
 * theme surface tokens. Raw colours appear only in these knobs.
 */
export const videoStyles = css`
  ${directionHost}
  ${pressFeedbackTokens}

  :host {
    display: block;
    box-sizing: border-box;
    max-inline-size: 100%;
    /* Keep control focus rings outside the clipped media plane. */
    overflow: visible;
    font-family: var(--vu-font-sans);
    -webkit-font-smoothing: antialiased;

    --video-radius: var(--vu-radius-md);
    --video-letterbox: #000;
    --video-chrome-fg: #fff;
    --video-chrome-bg: rgb(255 255 255 / 0.18);
    --video-chrome-bg-hover: rgb(255 255 255 / 0.28);
    --video-chrome-edge: rgb(255 255 255 / 0.12);
    /* Controls float in a dark translucent blurred capsule inset from the frame edges. */
    --video-bar-bg: rgb(28 28 30 / 0.5);
    --video-bar-filter: blur(var(--vu-blur-lg)) saturate(1.8);
    --video-bar-inset: var(--vu-space-3);
    --video-range-rest: rgb(255 255 255 / 0.35);
    --video-range-fill: var(--video-chrome-fg);
    /* One media range for seek and volume (track / thumb): a thin rail with a white playhead. */
    --video-range-track: 3px;
    --video-range-thumb: 12px;
    --video-button-size: var(--vu-control-height-sm);
    --video-play-size: 3.25rem;
    --video-icon-size: var(--vu-font-size-xl);
    --video-play-icon-size: 2rem;
    --press-scale: 0.94;

    color: var(--video-chrome-fg);
  }

  :host(:fullscreen),
  :host(:-webkit-full-screen) {
    inline-size: 100%;
    block-size: 100%;
    max-inline-size: none;
    --video-radius: 0;
  }

  :host([fit="cover"]) {
    --video-object-fit: cover;
  }

  :host([fit="contain"]) {
    --video-object-fit: contain;
  }

  :host([fit="fill"]) {
    --video-object-fit: fill;
  }

  :host([fit="none"]) {
    --video-object-fit: none;
  }

  [part="base"] {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
    background: var(--video-letterbox);
    border-radius: var(--video-radius);
    overflow: clip;
    overflow-clip-margin: var(--vu-space-1-5);
  }

  [part="video"] {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--video-object-fit, cover);
    object-position: center;
    border-radius: inherit;
    background: inherit;
  }

  /* Ripples of a skip: half a disc on the side the playhead moved to. */
  .skips {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    pointer-events: none;
  }
  .skips > span {
    position: absolute;
    inset-block: -20%;
    aspect-ratio: 1;
    border-radius: var(--vu-radius-full);
    background: var(--video-chrome-bg-hover);
  }
  .skips > [data-side="start"] {
    inset-inline-start: 0;
    translate: calc(var(--vu-dir) * -50%) 0;
  }
  .skips > [data-side="end"] {
    inset-inline-end: 0;
    translate: calc(var(--vu-dir) * 50%) 0;
  }

  [part="controls"] {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    pointer-events: none;
    opacity: 0;
    overflow: visible;
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  [part="controls"][data-visible] {
    opacity: 1;
    pointer-events: auto;
  }

  /* Round chrome buttons (volume, captions, fullscreen) and the centre play disc. */
  [part="mute"],
  [part="captions"],
  [part="fullscreen"],
  [part="play"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--video-button-size);
    block-size: var(--video-button-size);
    flex-shrink: 0;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-chrome-bg);
    backdrop-filter: blur(var(--vu-blur-md));
    -webkit-backdrop-filter: blur(var(--vu-blur-md));
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  /* vu-icon draws its glyph at 1em: size icons with font-size, not inline-size. */
  [part="mute"] vu-icon,
  [part="fullscreen"] vu-icon {
    font-size: var(--video-icon-size);
  }

  [part="play"] {
    place-self: center;
    inline-size: var(--video-play-size);
    block-size: var(--video-play-size);
    backdrop-filter: blur(var(--vu-blur-lg));
    -webkit-backdrop-filter: blur(var(--vu-blur-lg));
    box-shadow: 0 0 0 var(--vu-border-width) var(--video-chrome-edge);
  }

  [part="play"] vu-icon {
    font-size: var(--video-play-icon-size);
  }

  /* Inside the capsule, glyph buttons sit directly on the bar material (no disc of their own). */
  [part="mute"],
  [part="captions"],
  [part="fullscreen"] {
    background: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  @media (hover: hover) {
    [part="mute"]:hover,
    [part="captions"]:hover,
    [part="fullscreen"]:hover,
    [part="play"]:hover {
      background: var(--video-chrome-bg-hover);
    }
  }

  ${pressFeedback('[part="mute"], [part="captions"], [part="fullscreen"], [part="play"]', {
    mode: "scale",
    transition: false,
  })}

  [part="mute"]:focus,
  [part="captions"]:focus,
  [part="fullscreen"]:focus,
  [part="play"]:focus,
  [part="seek"]:focus,
  [part="volume"]:focus {
    outline: none;
  }

  [part="mute"]:focus-visible,
  [part="captions"]:focus-visible,
  [part="fullscreen"]:focus-visible,
  [part="play"]:focus-visible,
  [part="seek"]:focus-visible,
  [part="volume"]:focus-visible {
    box-shadow: var(--vu-focus-ring);
  }

  .captions-glyph {
    font-size: var(--vu-font-size-2xs);
    font-weight: var(--vu-font-weight-bold);
    letter-spacing: var(--vu-letter-spacing-fine);
    line-height: var(--vu-line-height-none);
    padding: var(--vu-space-half) var(--vu-space-0-75);
    border: var(--vu-border-width-emphasis) solid currentColor;
    border-radius: var(--vu-radius-xs);
  }

  [part="captions"][aria-pressed="false"] .captions-glyph {
    opacity: var(--vu-opacity-subtle);
  }

  /* Bottom bar: time · scrubber · time · actions (volume, captions, fullscreen), as one floating
     translucent capsule rather than a full-width gradient scrim. */
  [part="bottom-bar"] {
    position: relative;
    z-index: var(--vu-z-raised);
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    align-items: center;
    gap: var(--vu-space-2-5);
    margin: var(--video-bar-inset);
    padding: var(--vu-space-1) var(--vu-space-1) var(--vu-space-1) var(--vu-space-4);
    border-radius: var(--vu-radius-full);
    background: var(--video-bar-bg);
    backdrop-filter: var(--video-bar-filter);
    -webkit-backdrop-filter: var(--video-bar-filter);
    box-shadow: inset 0 0 0 var(--vu-border-width) var(--video-chrome-edge);
  }

  [part="actions"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-half);
  }

  [part="time-current"],
  [part="time-remaining"] {
    font: var(--vu-text-caption);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    user-select: none;
    min-inline-size: 2.25rem;
    /* Clock readouts ("-0:10") keep their own order on RTL pages; the bar around them still
       mirrors. Without isolation the minus lands after the digits ("0:10-"). */
    direction: ltr;
    unicode-bidi: isolate;
  }

  [part="time-current"] {
    text-align: start;
  }

  [part="time-remaining"] {
    text-align: end;
  }

  /* The readouts are LTR-isolated, so align them to the bar's (mirrored) outer edges here. */
  :host(:dir(rtl)) [part="time-current"] {
    text-align: right;
  }

  :host(:dir(rtl)) [part="time-remaining"] {
    text-align: left;
  }

  [part="volume-shell"] {
    position: relative;
    inline-size: var(--video-button-size);
  }

  /* Opens upward from the bottom bar; fades instead of toggling display. */
  [part="volume-popover"] {
    position: absolute;
    inset-block-end: calc(100% + var(--vu-space-3));
    inset-inline-start: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--vu-space-2) 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-bar-bg);
    backdrop-filter: var(--video-bar-filter);
    -webkit-backdrop-filter: var(--video-bar-filter);
    box-shadow: inset 0 0 0 var(--vu-border-width) var(--video-chrome-edge);
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    translate: calc(var(--vu-dir) * -50%) var(--vu-space-1);
    transition:
      opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic),
      translate var(--vu-duration-exit) var(--vu-ease-in-out-cubic),
      visibility var(--vu-duration-instant) var(--vu-ease-linear) var(--vu-duration-exit);
  }

  [part="volume-popover"][data-open] {
    pointer-events: auto;
    opacity: 1;
    visibility: visible;
    translate: calc(var(--vu-dir) * -50%) 0;
    transition:
      opacity var(--vu-duration-normal) var(--vu-ease-out-fluid),
      translate var(--vu-duration-normal) var(--vu-ease-out-fluid),
      visibility var(--vu-duration-instant) var(--vu-ease-linear);
  }

  [part="volume-rail"] {
    position: relative;
    display: block;
    inline-size: 1.25rem;
    block-size: 5.5rem;
    overflow: visible;
  }

  [part="volume-rail"]::before,
  [part="volume-rail"]::after {
    content: "";
    position: absolute;
    inset-inline: 0;
    inline-size: var(--video-range-track);
    margin-inline: auto;
    border-radius: var(--vu-radius-full);
    pointer-events: none;
  }

  [part="volume-rail"]::before {
    inset-block: 0;
    background: var(--video-range-rest);
  }

  [part="volume-rail"]::after {
    inset-block-end: 0;
    block-size: var(--video-volume, 100%);
    max-block-size: 100%;
    background: var(--video-range-fill);
  }

  [part="volume"] {
    -webkit-appearance: none;
    appearance: none;
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: 50%;
    inline-size: 5.5rem;
    block-size: 1.25rem;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    opacity: 0.001;
    transform: translate(calc(var(--vu-dir) * -50%), -50%) rotate(-90deg);
  }

  [part="volume"]:focus-visible {
    opacity: 1;
  }

  [part="seek"] {
    -webkit-appearance: none;
    appearance: none;
    inline-size: 100%;
    block-size: 1.75rem;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  [part="seek"]:disabled {
    cursor: default;
  }

  /*
   * Vendor pseudo-elements each get their own rule: an unknown pseudo-element in a selector list
   * invalidates the whole rule in every engine.
   */
  /*
   * The native thumb centre travels from thumb/2 to (100% - thumb/2), not 0 → 100%, so the fill
   * ends at that same point; a plain percentage ran ahead of / behind the dot at either end.
   * Chrome mirrors the range in RTL, so the fill flips with it.
   */
  [part="seek"]::-webkit-slider-runnable-track {
    --_seek-fill-end: calc(
      var(--video-range-thumb) / 2 + (100% - var(--video-range-thumb)) *
        var(--video-progress-ratio, 0)
    );
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: linear-gradient(
      var(--_seek-fill-to),
      var(--video-range-fill) 0 var(--_seek-fill-end),
      var(--video-range-rest) var(--_seek-fill-end) 100%
    );
  }

  :host {
    --_seek-fill-to: to right;
  }

  :host(:dir(rtl)) {
    --_seek-fill-to: to left;
  }

  [part="seek"]::-moz-range-track {
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: var(--video-range-rest);
  }

  [part="seek"]::-moz-range-progress {
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: var(--video-range-fill);
  }

  [part="volume"]::-webkit-slider-runnable-track {
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: transparent;
  }

  [part="volume"]::-moz-range-track {
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: transparent;
  }

  [part="volume"]::-moz-range-progress {
    block-size: var(--video-range-track);
    border-radius: var(--vu-radius-full);
    background: transparent;
  }

  [part="seek"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    inline-size: var(--video-range-thumb);
    block-size: var(--video-range-thumb);
    margin-block-start: calc((var(--video-range-track) - var(--video-range-thumb)) / 2);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-range-fill);
    box-shadow: var(--vu-shadow-2);
    cursor: pointer;
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="volume"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    inline-size: var(--video-range-thumb);
    block-size: var(--video-range-thumb);
    margin-block-start: calc((var(--video-range-track) - var(--video-range-thumb)) / 2);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-range-fill);
    box-shadow: var(--vu-shadow-2);
    cursor: pointer;
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="seek"]::-moz-range-thumb {
    inline-size: var(--video-range-thumb);
    block-size: var(--video-range-thumb);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-range-fill);
    box-shadow: var(--vu-shadow-2);
    cursor: pointer;
  }

  [part="volume"]::-moz-range-thumb {
    inline-size: var(--video-range-thumb);
    block-size: var(--video-range-thumb);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--video-range-fill);
    box-shadow: var(--vu-shadow-2);
    cursor: pointer;
  }

  [part="seek"]:active::-webkit-slider-thumb,
  [part="seek"]:focus-visible::-webkit-slider-thumb {
    transform: scale(1.2);
  }

  [part="volume"]:active::-webkit-slider-thumb,
  [part="volume"]:focus-visible::-webkit-slider-thumb {
    transform: scale(1.2);
  }

  /* The playhead also grows under the pointer, not only while dragging. */
  @media (hover: hover) {
    [part="seek"]:hover::-webkit-slider-thumb,
    [part="volume"]:hover::-webkit-slider-thumb {
      transform: scale(1.2);
    }

    [part="seek"]:hover::-moz-range-thumb,
    [part="volume"]:hover::-moz-range-thumb {
      transform: scale(1.2);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="controls"],
    [part="volume-popover"],
    [part="mute"],
    [part="captions"],
    [part="fullscreen"],
    [part="play"] {
      transition-duration: var(--vu-duration-instant);
    }

    [part="seek"]::-webkit-slider-thumb {
      transition-duration: var(--vu-duration-instant);
    }

    [part="volume"]::-webkit-slider-thumb {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="seek"]::-webkit-slider-thumb {
      border: var(--vu-border-width-emphasis) solid var(--video-letterbox);
    }

    [part="seek"]::-moz-range-thumb {
      border: var(--vu-border-width-emphasis) solid var(--video-letterbox);
    }

    [part="mute"],
    [part="captions"],
    [part="fullscreen"],
    [part="play"] {
      box-shadow: 0 0 0 var(--vu-border-width) var(--video-chrome-fg);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="bottom-bar"],
    [part="volume-popover"] {
      background: var(--video-letterbox);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }

    [part="mute"],
    [part="captions"],
    [part="fullscreen"],
    [part="play"] {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    .skips {
      display: none;
    }

    [part="mute"],
    [part="captions"],
    [part="fullscreen"],
    [part="play"] {
      border: var(--vu-border-width) solid ButtonText;
    }

    [part="mute"]:focus-visible,
    [part="captions"]:focus-visible,
    [part="fullscreen"]:focus-visible,
    [part="play"]:focus-visible,
    [part="seek"]:focus-visible,
    [part="volume"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }

    [part="bottom-bar"],
    [part="volume-popover"] {
      border: var(--vu-border-width) solid CanvasText;
    }

    [part="seek"]::-webkit-slider-thumb {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: ButtonFace;
      box-shadow: none;
    }

    [part="seek"]::-moz-range-thumb {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: ButtonFace;
      box-shadow: none;
    }

    [part="seek"]::-webkit-slider-runnable-track {
      background: Canvas;
      border: var(--vu-border-width) solid CanvasText;
    }

    [part="seek"]::-moz-range-track {
      background: Canvas;
      border: var(--vu-border-width) solid CanvasText;
    }

    [part="volume-rail"]::before {
      forced-color-adjust: none;
      background: GrayText;
    }

    [part="volume-rail"]::after {
      forced-color-adjust: none;
      background: Highlight;
    }
  }
`;
