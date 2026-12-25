import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const previewPanelStyles = css`
  :host {
    display: block;
    min-block-size: 0;
    font-family: var(--vu-font-sans);
    --preview-width: 100%;
  }

  :host([device="tablet"]) {
    --preview-width: 48rem;
  }

  :host([device="mobile"]) {
    --preview-width: 24.375rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    min-block-size: 0;
    overflow: hidden;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-lg);
    background: var(--vu-color-surface);
  }

  [part="toolbar"] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vu-space-half);
    padding: var(--vu-space-1-5);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  .tool {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: calc(var(--vu-spacing) * 7);
    block-size: calc(var(--vu-spacing) * 7);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font-size: 0.9375rem;
    cursor: pointer;
  }

  :host(:dir(rtl)) .tool:nth-child(-n + 2) vu-icon {
    transform: scaleX(-1);
  }

  .tool:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .tool:focus-visible,
  [part="address"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('.tool:focus-visible, [part="address"]:focus-visible')}

  @media (hover: hover) {
    .tool:not(:disabled):hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  .address-form {
    display: flex;
    flex: 1 1 auto;
    min-inline-size: 0;
    margin-inline: var(--vu-space-1);
  }

  [part="address"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: calc(var(--vu-spacing) * 7);
    padding-inline: var(--vu-space-3);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
    font: inherit;
    font-size: var(--vu-font-size-xs);
    text-align: center;
  }

  [part="address"]:focus {
    text-align: start;
  }

  .devices {
    flex: 0 0 auto;
  }

  .progress {
    position: absolute;
    inset-inline: 0;
    inset-block-end: -1px;
    block-size: 2px;
    overflow: hidden;
    opacity: 0;
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  .progress::after {
    content: "";
    position: absolute;
    inset-block: 0;
    inline-size: 30%;
    background: var(--vu-color-accent);
    animation: preview-progress var(--vu-duration-pulse) var(--vu-ease-in-out-cubic) infinite;
  }

  :host([loading]) .progress {
    opacity: 1;
  }

  [part="viewport"] {
    display: flex;
    flex: 1 1 auto;
    justify-content: center;
    min-block-size: 0;
    overflow: auto;
    background: var(--vu-color-background);
  }

  :host(:not([device="desktop"])) [part="viewport"] {
    padding: var(--vu-space-4);
  }

  .screen {
    display: flex;
    flex-direction: column;
    flex: 0 1 var(--preview-width);
    max-inline-size: 100%;
    min-block-size: 0;
    background: var(--vu-color-surface);
  }

  :host(:not([device="desktop"])) .screen {
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-md);
    overflow: hidden;
    box-shadow: var(--vu-shadow-1);
  }

  iframe {
    flex: 1 1 auto;
    inline-size: 100%;
    min-block-size: 0;
    border: 0;
    background: white;
  }

  ::slotted(*) {
    flex: 1 1 auto;
  }

  @keyframes preview-progress {
    from {
      inset-inline-start: -30%;
    }
    to {
      inset-inline-start: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .progress::after {
      inline-size: 100%;
      animation: none;
      opacity: 0.6;
    }
  }
`;
