import { css } from "lit";

export const voiceVisualizerStyles = css`
  :host {
    display: inline-block;
    vertical-align: middle;
    --voice-visualizer-size: calc(var(--vu-spacing) * 14);
    --voice-visualizer-color: var(--vu-color-accent-text);
    --visualizer-bar: calc(var(--voice-visualizer-size) / 7);
    --visualizer-paint: var(--voice-visualizer-color);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --voice-visualizer-size: var(--vu-space-6);
  }
  :host([size="lg"]) {
    --voice-visualizer-size: calc(var(--vu-spacing) * 28);
  }

  :host([color="default"]) {
    --voice-visualizer-color: var(--vu-color-foreground);
  }
  :host([color="success"]) {
    --voice-visualizer-color: var(--vu-color-success-text);
  }
  :host([color="warning"]) {
    --voice-visualizer-color: var(--vu-color-warning-text);
  }
  :host([color="danger"]) {
    --voice-visualizer-color: var(--vu-color-danger-text);
  }

  /* The agent's own voice carries the colour; your voice and silence stay neutral. */
  :host([state="idle"]) {
    --visualizer-paint: var(--vu-color-control-border);
  }
  :host([state="listening"]) {
    --visualizer-paint: var(--vu-color-foreground);
  }

  [part="base"] {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--visualizer-bar) * 0.6);
    block-size: var(--voice-visualizer-size);
  }

  /* --l is the live level of the bar and --d its distance from the middle one. Full-height bars
     are clipped to their level, which moves smoothly without layout and keeps the ends round. */
  .bar {
    --visualizer-level: var(--l);
    flex: none;
    inline-size: var(--visualizer-bar);
    block-size: 100%;
    clip-path: inset(
      calc(
          (var(--voice-visualizer-size) - var(--visualizer-bar)) / 2 *
            (1 - var(--visualizer-level) * (1 - var(--d) * 0.16))
        )
        0 round var(--vu-radius-full)
    );
    background: var(--visualizer-paint);
    transition:
      clip-path var(--vu-duration-fast) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* Connecting: the dots fade from the middle outwards. */
  :host([state="connecting"]) .bar {
    animation: vu-visualizer-fade var(--vu-duration-pulse) var(--vu-ease-in-out-cubic) infinite;
    animation-delay: calc(var(--d) * var(--vu-duration-pulse) / 9);
  }
  /* Thinking: a small wave runs along the dots in reading order. */
  :host([state="thinking"]) .bar {
    animation: vu-visualizer-wave var(--vu-duration-pulse) var(--vu-ease-in-out-cubic) infinite;
    animation-delay: calc(var(--i) * var(--vu-duration-pulse) / 9);
  }

  @keyframes vu-visualizer-fade {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.25;
    }
  }
  @keyframes vu-visualizer-wave {
    0%,
    60%,
    100% {
      translate: 0 0;
    }
    30% {
      translate: 0 calc(var(--visualizer-bar) * -0.7);
    }
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* One still shape per state: dots, three dots, a low arch, a full arch. */
  @media (prefers-reduced-motion: reduce) {
    :host .bar {
      --visualizer-level: 0;
      animation: none;
      transition: none;
    }
    :host([state="listening"]) .bar {
      --visualizer-level: 0.35;
    }
    :host([state="speaking"]) .bar {
      --visualizer-level: 0.8;
    }
    :host([state="connecting"]) .bar {
      opacity: calc(1 - var(--d) * 0.25);
    }
    :host([state="thinking"]) .bar:nth-child(even) {
      opacity: 0.25;
    }
  }

  @media (forced-colors: active) {
    .bar {
      forced-color-adjust: none;
      background: CanvasText;
    }
    :host([state="idle"]) .bar {
      background: GrayText;
    }
    :host([state="speaking"]) .bar {
      background: Highlight;
    }
  }
`;
