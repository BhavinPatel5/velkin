import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { targetHitBox } from "../internals/styles/icon-button.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const imageMarkupStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-foreground);
  }

  ${pressFeedbackTokens}

  :host([hidden]) {
    display: none !important;
  }

  .wrap {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-block-size: 0;
    overflow: hidden;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface);
  }

  [part="toolbar"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    padding: var(--vu-space-1-5);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  .tool {
    display: inline-grid;
    place-items: center;
    inline-size: calc(var(--vu-spacing) * 7);
    block-size: calc(var(--vu-spacing) * 7);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    font-size: 1rem;
    cursor: pointer;
  }

  .tool[aria-pressed="true"] {
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  .tool:disabled {
    opacity: 0.35;
    cursor: default;
  }

  @media (hover: hover) {
    .tool:not(:disabled):hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  ${pressFeedback(".tool:not(:disabled)")}

  .sep {
    inline-size: var(--vu-border-width);
    block-size: 1.25rem;
    margin-inline: var(--vu-space-1);
    background: var(--vu-color-separator);
  }

  .grow {
    flex: 1 1 auto;
  }

  .colors {
    display: inline-flex;
    gap: var(--vu-space-1-5);
  }

  ${targetHitBox(".swatch")}

  .swatch {
    position: relative;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    padding: 0;
    border: var(--vu-border-width) solid
      color-mix(in oklab, var(--vu-color-foreground) 25%, transparent);
    border-radius: var(--vu-radius-full);
    background: var(--swatch);
    cursor: pointer;
  }

  .swatch[aria-checked="true"] {
    box-shadow:
      0 0 0 2px var(--vu-color-surface),
      0 0 0 4px var(--vu-color-accent);
  }

  .tool:focus-visible,
  .swatch:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".tool:focus-visible, .swatch:focus-visible")}

  /* The image is fitted inside the canvas (contain), whatever the panel size. */
  /* Cancel and Done wrap as a pair and stay at the trailing edge. */
  .finish {
    display: inline-flex;
    gap: var(--vu-space-1);
    margin-inline-start: auto;
  }

  [part="canvas"] {
    container-type: size;
    /* Flex, not grid: some engines size an auto grid track from the image's natural width. */
    display: flex;
    /* Size containment hides the image's height, so the basis is the default; a host height overrides it. */
    flex: 1 1 24rem;
    align-items: safe center;
    justify-content: safe center;
    min-block-size: 0;
    padding: var(--vu-space-3);
    overflow: auto;
    background: var(--vu-color-background);
  }

  .stage {
    position: relative;
    max-inline-size: 100%;
    max-block-size: 100%;
  }

  .stage img {
    display: block;
    max-inline-size: calc(100cqi - var(--vu-space-3) * 2);
    max-block-size: calc(100cqb - var(--vu-space-3) * 2);
    border-radius: var(--vu-radius-sm);
    user-select: none;
    -webkit-user-drag: none;
  }

  .stage svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    touch-action: none;
    cursor: crosshair;
  }

  .tool-text .stage svg {
    cursor: text;
  }

  .crop-shade:not(.crop-edge) {
    fill: color-mix(in oklab, black 45%, transparent);
  }

  .crop-edge {
    stroke: white;
    stroke-width: 2;
    stroke-dasharray: 6 4;
    vector-effect: non-scaling-stroke;
  }

  .text-entry {
    position: absolute;
    transform: translateY(-80%);
    min-inline-size: 8rem;
    padding: 2px var(--vu-space-1);
    border: var(--vu-border-width) solid var(--vu-color-accent);
    border-radius: var(--vu-radius-xs);
    background: var(--vu-color-surface);
    font: inherit;
    font-weight: var(--vu-font-weight-semibold);
  }

  .text-entry:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".text-entry:focus-visible")}
`;
