import { css } from "lit";
import { waveBars } from "../internals/audio/wave-bars.js";
import { directionHost } from "../internals/styles/direction.css.js";

export const waveformStyles = css`
  ${directionHost}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    --waveform-size: calc(var(--vu-spacing) * 10);
    --waveform-color: var(--vu-color-accent);
    --waveform-track: color-mix(in oklab, var(--vu-color-muted) 40%, transparent);
    --wave-bar-size: 3px;
    --wave-bar-gap: 2px;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --waveform-size: var(--vu-space-6);
  }
  :host([size="lg"]) {
    --waveform-size: calc(var(--vu-spacing) * 16);
  }

  [part="base"] {
    position: relative;
    display: flex;
    align-items: center;
    block-size: var(--waveform-size);
    border-radius: var(--vu-radius-sm);
  }

  ${waveBars('[part="bars"]')}

  [part="bars"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: 100%;
    /* The newest bars stay in view when the box shrinks before it is measured again. */
    justify-content: flex-end;
    overflow: hidden;
    contain: strict;
  }

  [part="bars"] > span {
    flex-shrink: 0;
    block-size: calc(var(--l) * 100%);
    min-block-size: var(--wave-bar-size);
    background: var(--waveform-color);
  }

  /* Each bar fills as the playhead crosses it, so nothing is drawn twice. */
  .recorded > [part="bars"] {
    justify-content: space-between;
  }
  .recorded > [part="bars"] > span {
    background: color-mix(
      in oklab,
      var(--waveform-color) calc(clamp(0, var(--p) * var(--n) - var(--i), 1) * 100%),
      var(--waveform-track)
    );
  }

  /* Without peaks the recording is a plain line, inset so the round marker stays inside the box. */
  .plain {
    --waveform-knob: var(--vu-space-3);
    padding-inline: calc(var(--waveform-knob) / 2);
  }
  [part="rail"] {
    flex: 1 1 auto;
    block-size: var(--vu-space-1);
    overflow: hidden;
    border-radius: var(--vu-radius-full);
    background: color-mix(in oklab, var(--waveform-track) 45%, transparent);
  }
  .fill {
    block-size: 100%;
    background: var(--waveform-color);
    translate: calc(var(--vu-dir) * (var(--p) - 1) * 100%) 0;
  }

  /* Slides in from the start side, where overflow never makes the page scroll. */
  .playhead {
    position: absolute;
    inset-block: 0;
    inset-inline: calc(var(--waveform-knob, 0px) / 2);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    pointer-events: none;
    translate: calc(var(--vu-dir) * (var(--p) - 1) * 100%) 0;
  }
  [part="playhead"] {
    flex: none;
    inline-size: 2px;
    block-size: 100%;
    margin-inline-end: -1px;
    border-radius: var(--vu-radius-full);
    background: var(--waveform-color);
  }
  .plain [part="playhead"] {
    inline-size: var(--waveform-knob);
    block-size: var(--waveform-knob);
    margin-inline-end: calc(var(--waveform-knob) / -2);
  }

  /* From one reported position to the next, at the pace of the sound. */
  .playing > [part="bars"] > span {
    transition: background-color var(--fill-time) var(--vu-ease-linear);
  }
  .playing .fill,
  .playing > .playhead {
    transition: translate var(--fill-time) var(--vu-ease-linear);
  }
  @media (prefers-reduced-motion: reduce) {
    .playing > [part="bars"] > span,
    .playing .fill,
    .playing > .playhead {
      transition: none;
    }
  }

  .seekable {
    cursor: pointer;
    touch-action: pan-y;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  :host([disabled]) .seekable {
    cursor: var(--vu-cursor-disabled, not-allowed);
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Keyboard and screen readers use the native slider; the wrapper takes the pointer. */
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  .seekable:has(input:focus-visible) {
    box-shadow: var(--vu-focus-ring);
  }

  @media (forced-colors: active) {
    :host {
      --waveform-color: Highlight;
      --waveform-track: GrayText;
    }
    [part="bars"] > span,
    [part="rail"],
    .fill,
    [part="playhead"] {
      forced-color-adjust: none;
    }
    .live {
      --waveform-color: CanvasText;
    }
    .seekable:has(input:focus-visible) {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: 2px;
      box-shadow: none;
    }
  }
`;
