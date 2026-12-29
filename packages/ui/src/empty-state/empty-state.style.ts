import { css } from "lit";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const emptyStateStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    text-align: center;
    --empty-state-pad: var(--vu-space-8);
    --empty-state-gap: var(--vu-space-1);
    --empty-state-media-size: 3.5rem;
    --empty-state-heading-size: var(--vu-font-size-lg);
    --empty-state-text-size: var(--vu-font-size-md);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --empty-state-pad: var(--vu-space-4);
    --empty-state-gap: var(--vu-space-half);
    --empty-state-media-size: 2.5rem;
    --empty-state-heading-size: var(--vu-font-size-md);
    --empty-state-text-size: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    --empty-state-pad: var(--vu-space-10);
    --empty-state-gap: var(--vu-space-2);
    --empty-state-media-size: 4rem;
    --empty-state-heading-size: var(--vu-font-size-xl);
    --empty-state-text-size: var(--vu-font-size-md);
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--empty-state-gap);
    box-sizing: border-box;
    block-size: 100%;
    padding: var(--empty-state-pad) var(--vu-space-4);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-surface);
  }
  :host([variant="outline"]) [part="base"] {
    border-color: var(--vu-color-border);
  }

  [part="media"] {
    display: grid;
    place-items: center;
    max-inline-size: 100%;
    margin-block-end: var(--vu-space-2);
  }
  ${collapseWhenSlotMissing("media", '[part="media"]:not(.has-icon)')}

  .icon {
    display: grid;
    place-items: center;
    inline-size: var(--empty-state-media-size);
    block-size: var(--empty-state-media-size);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-default);
    color: var(--vu-color-foreground);
    font-size: calc(var(--empty-state-media-size) * 0.45);
  }

  [part="heading"] {
    max-inline-size: 32rem;
    font-size: var(--empty-state-heading-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
    text-wrap: balance;
  }

  [part="description"] {
    max-inline-size: 28rem;
    margin: 0;
    font-size: var(--empty-state-text-size);
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-muted);
    text-wrap: pretty;
  }

  [part="heading"],
  [part="description"] {
    overflow-wrap: anywhere;
  }

  [part="actions"] {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--vu-space-2);
    margin-block-start: var(--vu-space-3);
  }
  ${collapseWhenSlotMissing("actions", '[part="actions"]')}

  @media (forced-colors: active) {
    .icon {
      border: var(--vu-border-width) solid CanvasText;
    }
  }
`;
