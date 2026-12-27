import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { forcedColorsSelected } from "../internals/styles/forced-colors.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const chipStyles = css`
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}
  ${iconButtonTokens}
  ${drawnMarkStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    /* A long label is cut inside the container instead of running past it. */
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    line-height: var(--vu-line-height-snug);
    vertical-align: middle;

    /* Neutral solid is one step stronger than neutral soft (surface-secondary), matching
       vu-button, so solid and soft stay distinct with the default intent. */
    --chip-strong: var(--vu-color-default-strong);
    --chip-strong-fg: var(--vu-color-default-foreground);
    /* Gray style: translucent neutral fill (fill scale), same recipe as vu-button. */
    --chip-soft: var(--vu-color-fill);
    --chip-soft-fg: var(--vu-color-foreground);
    --chip-strong-hover: var(--vu-color-default-strong-hover);
    --chip-soft-hover: color-mix(in oklab, var(--vu-color-foreground) 16%, transparent);

    --chip-bg: var(--chip-soft);
    --chip-fg: var(--chip-soft-fg);

    --chip-border: var(--vu-border-width) solid transparent;
    --chip-shadow: none;

    /* Compact control contract: 24 / 28 / 32px at sm / md / lg (one height per size; padding never
       grows it). */
    --chip-block-size: var(--vu-csm-compact-min-block-size);
    --chip-gap: var(--vu-space-1);
    --chip-px: var(--vu-space-2);
    --chip-font-size: var(--vu-font-size-sm);
    --chip-icon-size: var(--vu-font-size-md);
    --chip-radius: var(--vu-radius-full);
    --chip-spinner-size: var(--vu-font-size-md);

    /* Dismiss: a concentric circle one 4px inset inside the pill; the hit box reaches
       --vu-target-min through the shared icon-button module. */
    --chip-close-size: calc(var(--chip-block-size) - var(--vu-space-2));
    --chip-close-icon: var(--vu-font-size-sm);

    --icon-button-size: var(--chip-close-size);
    --icon-button-icon-size: var(--chip-close-icon);
    /* Inside the pill an outer ring would cover the label; the inset ring stays in the circle. */
    --icon-button-focus-ring: var(--vu-focus-ring-inset);
  }

  :host([size="sm"]) {
    --chip-gap: var(--vu-space-1);
    --chip-px: var(--vu-space-2);
    --chip-font-size: var(--vu-font-size-xs);
    --chip-icon-size: var(--vu-font-size-sm);
    --chip-spinner-size: var(--vu-font-size-sm);
    --chip-close-icon: var(--vu-font-size-xs);
  }
  :host([size="md"]) {
    --chip-gap: var(--vu-space-1);
    --chip-px: var(--vu-space-2-5);
    --chip-font-size: var(--vu-font-size-sm);
    --chip-icon-size: var(--vu-font-size-md);
    --chip-spinner-size: var(--vu-font-size-md);
    --chip-close-icon: var(--vu-font-size-sm);
  }
  :host([size="lg"]) {
    --chip-gap: var(--vu-space-1-5);
    --chip-px: var(--vu-space-3);
    --chip-font-size: var(--vu-font-size-md);
    --chip-icon-size: var(--vu-font-size-lg);
    --chip-spinner-size: var(--vu-font-size-lg);
    --chip-close-icon: var(--vu-font-size-md);
  }

  :host([color="primary"]) {
    --chip-strong: var(--vu-color-accent);
    --chip-strong-fg: var(--vu-color-accent-foreground);
    --chip-soft: var(--vu-color-accent-soft);
    --chip-soft-fg: var(--vu-color-accent-soft-foreground);
    --chip-strong-hover: color-mix(
      in oklab,
      var(--vu-color-accent) 92%,
      var(--vu-color-foreground) 8%
    );
    --chip-soft-hover: var(--vu-color-accent-soft-hover);
  }
  :host([color="success"]) {
    --chip-strong: var(--vu-color-success);
    --chip-strong-fg: var(--vu-color-success-foreground);
    --chip-soft: var(--vu-color-success-soft);
    --chip-soft-fg: var(--vu-color-success-soft-foreground);
    --chip-strong-hover: color-mix(
      in oklab,
      var(--vu-color-success) 92%,
      var(--vu-color-foreground) 8%
    );
    --chip-soft-hover: var(--vu-color-success-soft-hover);
  }
  :host([color="warning"]) {
    --chip-strong: var(--vu-color-warning);
    --chip-strong-fg: var(--vu-color-warning-foreground);
    --chip-soft: var(--vu-color-warning-soft);
    --chip-soft-fg: var(--vu-color-warning-soft-foreground);
    --chip-strong-hover: color-mix(
      in oklab,
      var(--vu-color-warning) 92%,
      var(--vu-color-foreground) 8%
    );
    --chip-soft-hover: var(--vu-color-warning-soft-hover);
  }
  :host([color="danger"]) {
    --chip-strong: var(--vu-color-danger);
    --chip-strong-fg: var(--vu-color-danger-foreground);
    --chip-soft: var(--vu-color-danger-soft);
    --chip-soft-fg: var(--vu-color-danger-soft-foreground);
    --chip-strong-hover: color-mix(
      in oklab,
      var(--vu-color-danger) 92%,
      var(--vu-color-foreground) 8%
    );
    --chip-soft-hover: var(--vu-color-danger-soft-hover);
  }

  :host([variant="solid"]) {
    --chip-bg: var(--chip-strong);
    --chip-fg: var(--chip-strong-fg);
    --chip-border: var(--vu-border-width) solid transparent;
    --chip-shadow: none;
  }
  :host([variant="soft"]) {
    --chip-bg: var(--chip-soft);
    --chip-fg: var(--chip-soft-fg);
    --chip-border: var(--vu-border-width) solid transparent;
    --chip-shadow: none;
  }

  :host([disabled]) {
    cursor: not-allowed;
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Disabled kills pointer events on the interactive surface, never on the host (rule 20). */
  :host([disabled]) .chip {
    pointer-events: none;
  }

  .chip.is-closing {
    pointer-events: none;
  }

  .chip {
    position: relative;
    display: inline-flex;
    width: max-content;
    max-inline-size: 100%;
    box-sizing: border-box;
    align-items: center;
    gap: var(--chip-gap);
    block-size: var(--chip-block-size);
    padding-block: 0;
    padding-inline: var(--chip-px);
    border: var(--chip-border);
    border-radius: var(--chip-radius);
    background: var(--chip-bg);
    color: var(--chip-fg);
    box-shadow: var(--chip-shadow);
    font-size: var(--chip-font-size);
    font-weight: var(--vu-font-weight-medium);
    letter-spacing: var(--vu-letter-spacing-normal);
    white-space: nowrap;
    cursor: default;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  :host([icononly]) .chip {
    aspect-ratio: 1;
    justify-content: center;
    padding-inline: 0;
    inline-size: var(--chip-block-size);
  }
  /* The control fills the square; centre the glyph inside it (it otherwise sits at the start). */
  :host([icononly]) [part="control"] {
    justify-content: center;
  }

  :host([selected]) .chip {
    box-shadow: var(--vu-shadow-inset-pressed);
  }

  /* Selected (filter tokens): never a colour change alone — a leading checkmark and
     semibold text come with it. A neutral chip turns accent-tinted; a coloured soft chip (already
     tinted at rest) turns to its solid fill; a solid chip deepens. */
  :host([selected]) [part="control"] {
    font-weight: var(--vu-font-weight-semibold);
  }
  :host([selected][variant="soft"]) .chip {
    background: var(--chip-strong);
    color: var(--chip-strong-fg);
    box-shadow: none;
  }
  :host([selected][variant="soft"]:not([color])) .chip,
  :host([selected][variant="soft"][color="default"]) .chip {
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
  }

  :host([selected][variant="solid"]) .chip {
    background: var(--chip-strong-hover);
  }

  /* Press reads stronger than hover: the shared pressed tint over the current fill. */
  .chip.interactive:active:not(:has([part="close"]:active)) {
    background-image: linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint));
  }

  [part="control"] {
    display: inline-flex;
    min-inline-size: 0;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--chip-gap);
    border: 0;
    padding: 0;
    margin: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-decoration: none;
    line-height: inherit;
    cursor: inherit;
  }

  .chip.interactive [part="control"] {
    cursor: var(--vu-cursor-interactive);
  }

  /* The whole pill is the hit area of a toggle / link chip (at least --vu-target-min tall);
     the dismiss button paints above it because it comes later in the tree. */
  .chip.interactive [part="control"]::after {
    content: "";
    position: absolute;
    inset-block: min(0px, calc((100% - var(--vu-target-min)) / 2));
    inset-inline: 0;
    border-radius: inherit;
  }

  button[part="control"] {
    cursor: var(--vu-cursor-interactive);
    -webkit-tap-highlight-color: transparent;
  }

  /* Focus rings the whole pill, like every other control. */
  button[part="control"]:focus-visible,
  a[part="control"]:focus-visible {
    outline: none;
  }
  .chip:has(> [part="control"]:focus-visible) {
    box-shadow: var(--vu-focus-ring);
  }
  :host([selected]) .chip:has(> [part="control"]:focus-visible) {
    box-shadow: var(--vu-shadow-inset-pressed), var(--vu-focus-ring);
  }

  /* Press scales the pill surface, not the label inside it. */
  ${pressFeedback(".chip", {
    mode: "scale",
    transition: false,
    active: '.chip.interactive:active:not(:has([part="close"]:active))',
    inert: ":host([disabled]) .chip, :host([loading]) .chip",
  })}

  /* Loading: hide the label chrome, not the control itself (a visibility:hidden button
     would drop focus); the spinner is centred over the unchanged fill — no scrim. */
  :host([loading]) [part="control"] > *,
  :host([loading]) [part="start"],
  :host([loading]) [part="end"],
  :host([loading]) [part="icon"],
  .chip.loading [part="control"] > *,
  .chip.loading [part="start"],
  .chip.loading [part="end"],
  .chip.loading [part="icon"] {
    visibility: hidden;
  }

  [part="start"],
  [part="end"] {
    display: contents;
    line-height: 1;
  }

  @media (hover: hover) {
    :host([variant="solid"]:not([disabled]):not([loading]):not([selected])) .chip:hover {
      background: var(--chip-strong-hover);
    }
    :host([variant="soft"]:not([disabled]):not([loading]):not([selected])) .chip:hover {
      background: var(--chip-soft-hover);
    }
    /* Selected + hover: the shared active tint layered over the selected fill. */
    :host([selected][variant="solid"]:not([disabled]):not([loading])) .chip:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        var(--chip-strong-hover);
    }
    :host([selected][variant="soft"]:not([disabled]):not([loading])) .chip:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        var(--chip-soft-hover);
      color: var(--chip-soft-fg);
    }
    :host(:not([selected])) .chip.interactive:hover [part="control"] {
      text-decoration: none;
    }
  }

  /* Dismiss sits concentric in the end cap: inset = (pill − close) / 2 = --vu-space-1. */
  .chip:has([part="close"]) {
    padding-inline-end: calc((var(--chip-block-size) - var(--chip-close-size)) / 2);
  }

  ${iconButton('[part="close"]', { disabled: '[part="close"][aria-disabled="true"]' })}

  [part="close"] {
    /* Visible hover / press on the dismiss target (the shared recipe's 5% is too faint on a fill). */
    --icon-button-hover-bg: var(--vu-color-fill);
    --icon-button-active-bg: color-mix(in oklab, var(--vu-color-foreground) 20%, transparent);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  :host([disabled]) [part="close"] {
    cursor: not-allowed;
  }

  .icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: inherit;
    font-size: var(--chip-icon-size);
    line-height: 1;
  }

  /* A label longer than the pill (host width capped by the layout or a max-inline-size)
     truncates with an ellipsis instead of painting past the capsule. */
  .label {
    display: block;
    min-inline-size: 0;
    /* Direction from the label's own text: an English label in an RTL page keeps its start. */
    unicode-bidi: plaintext;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  slot[hidden],
  .label[hidden] {
    display: none;
  }

  vu-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
  }

  ::slotted(vu-icon) {
    font-size: var(--chip-icon-size);
  }

  .loading-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: inherit;
    pointer-events: none;
  }

  /* Activity indicator (vu-spinner ticks) in the chip's label colour. */
  .loading-spinner {
    --spinner-size: var(--chip-spinner-size);
    inline-size: var(--chip-spinner-size);
    block-size: var(--chip-spinner-size);
    color: currentColor;
  }

  @media (prefers-reduced-motion: reduce) {
    .chip {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  /* Forced colours: the system palette replaces author fills; every pill gets a
     CanvasText edge, interactive pills read as buttons, selected pills use the Highlight pair. */
  @media (forced-colors: active) {
    .chip {
      border: var(--vu-border-width) solid CanvasText;
    }
    .chip.interactive {
      border-color: ButtonText;
      color: ButtonText;
      background-color: ButtonFace;
    }
    .chip:has(> [part="control"]:focus-visible) {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-border-width);
    }
  }
  /* :is() lifts the selector past the variant / colour selected rules so Highlight always wins. */
  ${forcedColorsSelected(":host([selected]:is([variant], :not([variant])):is([color], :not([color]))) .chip")}
`;
