import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

export const badgeStyles = css`
  ${directionHost}
  ${digitStyles}

  :host {
    display: inline-flex;
    position: relative;
    box-sizing: border-box;
    line-height: var(--vu-line-height-none);
    vertical-align: middle;

    --badge-bg: var(--vu-color-danger-soft);
    --badge-fg: var(--vu-color-danger-soft-foreground);
    --badge-ring: var(--vu-color-danger);

    /* Pill/dot scale — fixed block-size + matching min-inline keeps single digits circular. */
    --badge-min-size: var(--vu-space-5);
    --badge-px: var(--vu-space-1-5);
    --badge-font-size: var(--vu-font-size-xs);
    /* Status dots are a separate, smaller scale than count pills: 8 / 10 / 12px. */
    --badge-dot-size: var(--vu-space-2-5);
    /* Corner inset: 0 on boxes; 14.6% (= 1 - 1/sqrt 2) puts the badge on a circle's 45deg point. */
    --badge-overlap-inset: 0%;

    /* Translate is written for LTR and multiplied by --vu-dir, so RTL keeps straddling. */
    --badge-translate-x: 50%;
    --badge-translate-y: -50%;
  }

  :host([size="sm"]) {
    --badge-dot-size: var(--vu-space-2);
    --badge-min-size: var(--vu-space-4);
    --badge-px: var(--vu-space-1);
    --badge-font-size: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --badge-dot-size: var(--vu-space-3);
    --badge-min-size: var(--vu-space-6);
    --badge-px: var(--vu-space-1-5);
    --badge-font-size: var(--vu-font-size-sm);
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Neutral mark: muted fill (>= 3:1 on page and surfaces in both modes) with page-colour text,
     instead of surface-secondary which vanished on white / dark anchors. */
  :host([color="default"]) {
    --badge-bg: var(--vu-color-muted);
    --badge-fg: var(--vu-color-background);
    --badge-ring: var(--vu-color-muted);
  }
  :host([color="primary"]) {
    --badge-bg: var(--vu-color-accent);
    --badge-fg: var(--vu-color-accent-foreground);
    --badge-ring: var(--vu-color-accent);
  }
  :host([color="success"]) {
    --badge-bg: var(--vu-color-success);
    --badge-fg: var(--vu-color-success-foreground);
    --badge-ring: var(--vu-color-success);
  }
  :host([color="warning"]) {
    --badge-bg: var(--vu-color-warning);
    --badge-fg: var(--vu-color-warning-foreground);
    --badge-ring: var(--vu-color-warning);
  }
  :host([color="danger"]) {
    --badge-bg: var(--vu-color-danger);
    --badge-fg: var(--vu-color-danger-foreground);
    --badge-ring: var(--vu-color-danger);
  }

  [part="base"] {
    display: inline-flex;
    position: relative;
  }

  [part="badge"] {
    position: absolute;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    block-size: var(--badge-min-size);
    min-inline-size: var(--badge-min-size);
    padding-block: 0;
    padding-inline: var(--badge-px);
    background: var(--badge-bg);
    color: var(--badge-fg);
    border-radius: var(--vu-radius-full);
    font-family: var(--vu-font-sans);
    font-size: var(--badge-font-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: 1;
    letter-spacing: var(--vu-letter-spacing-tight);
    white-space: nowrap;
    user-select: none;
    pointer-events: none;
    transform: translate(calc(var(--badge-translate-x) * var(--vu-dir)), var(--badge-translate-y));
    transition:
      opacity var(--vu-duration-normal) var(--vu-ease-out-cubic),
      transform
        calc(
          var(--vu-duration-normal) + var(--vu-motion-amount, 0) *
            (var(--vu-duration-slow) - var(--vu-duration-normal))
        )
        var(--vu-ease-pop);
  }

  /* After size rules so padding wins over :host([size]) [part=badge] when both match. */
  [part="badge"].is-dot {
    inline-size: var(--badge-dot-size);
    block-size: var(--badge-dot-size);
    min-inline-size: var(--badge-dot-size);
    padding-inline: 0;
    padding-block: 0;
  }

  .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    /* Direction from the value itself: a capped count stays "99+" in RTL (no strong characters
       → LTR), while a Hebrew / Arabic text label still reads right to left. */
    unicode-bidi: plaintext;
  }
  .count {
    unicode-bidi: plaintext;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  ::slotted(*) {
    color: inherit;
    line-height: 1;
  }

  /* Halo ring — always on: a badge is cut out of its anchor by a surface-coloured ring. */
  [part="badge"] {
    box-shadow: 0 0 0 var(--vu-border-width-emphasis)
      var(--badge-bordered-gap-color, var(--vu-color-background));
  }

  [part="badge"].is-hidden {
    opacity: 0;
    transform: translate(calc(var(--badge-translate-x) * var(--vu-dir)), var(--badge-translate-y))
      scale(calc(0.6 - 0.3 * var(--vu-motion-amount, 0)));
    transition:
      opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic),
      transform var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
    pointer-events: none;
  }

  /* Round anchors (avatars, FABs): pull the badge in to the circle's edge. */
  [part="base"].overlap-circular {
    --badge-overlap-inset: 14.6%;
  }

  /* Trailing corners only, in logical properties so they mirror in RTL. top-end is the default. */
  [part="badge"] {
    inset-block-start: var(--badge-overlap-inset);
    inset-inline-end: var(--badge-overlap-inset);
    --badge-translate-x: 50%;
    --badge-translate-y: -50%;
  }
  :host([position="bottom-end"]) [part="badge"] {
    inset-block-start: auto;
    inset-block-end: var(--badge-overlap-inset);
    --badge-translate-y: 50%;
  }

  /* Standalone (nothing slotted): the badge sits in the line like a sidebar / list count —
     no corner offset and no cut-out ring, since there is no anchor to cut it out of. */
  [part="base"].standalone [part="badge"] {
    position: static;
    --badge-translate-x: 0%;
    --badge-translate-y: 0%;
    box-shadow: none;
  }

  /* Processing pulse: a compositor-only ring (scale + opacity) behind the mark at the
     idle-loop period. Stops under reduced motion. */
  :host([processing]) [part="badge"]::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--badge-ring);
    opacity: 0;
    animation: vu-badge-pulse var(--vu-duration-pulse) var(--vu-ease-out-cubic) infinite;
    pointer-events: none;
  }

  @keyframes vu-badge-pulse {
    0% {
      scale: 1;
      opacity: var(--vu-opacity-strong);
    }
    80%,
    100% {
      scale: 2.1;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="badge"],
    [part="badge"].is-hidden {
      transition-duration: var(--vu-duration-instant);
    }
    [part="badge"].is-hidden {
      transform: translate(
        calc(var(--badge-translate-x) * var(--vu-dir)),
        var(--badge-translate-y)
      );
    }
    :host([processing]) [part="badge"]::after {
      animation: none;
    }
  }

  @media (prefers-contrast: more) {
    [part="badge"] {
      outline: var(--vu-border-width-emphasis) solid transparent;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
    [part="badge"] {
      box-shadow: 0 0 0 calc(var(--vu-border-width-emphasis) * 2)
        var(--badge-bordered-gap-color, var(--vu-color-background));
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    [part="badge"] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
    [part="badge"] {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid Canvas;
      outline-offset: var(--vu-border-width-emphasis);
    }
    /* A dot has no glyph: an outline-only ring is too faint, so it is a solid system-colour disc. */
    [part="badge"].is-dot {
      forced-color-adjust: none;
      background: CanvasText;
    }
    :host([disabled]) [part="badge"].is-dot {
      background: GrayText;
      border-color: GrayText;
    }
    [part="base"].standalone [part="badge"] {
      outline-color: transparent;
    }
  }
`;
