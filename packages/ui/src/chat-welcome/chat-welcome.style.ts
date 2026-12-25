import { css } from "lit";

export const chatWelcomeStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    text-align: center;
    color: var(--vu-color-foreground);
    --welcome-pad: var(--vu-space-8);
    --welcome-gap: var(--vu-space-3);
    --welcome-heading: var(--vu-font-size-xl);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --welcome-pad: var(--vu-space-5);
    --welcome-gap: var(--vu-space-2);
    --welcome-heading: var(--vu-font-size-lg);
  }

  :host([size="lg"]) {
    --welcome-pad: var(--vu-space-10);
    --welcome-gap: var(--vu-space-4);
    --welcome-heading: var(--vu-font-size-2xl);
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--welcome-gap);
    padding: var(--welcome-pad) var(--vu-space-4);
    border-radius: var(--vu-radius-lg);
  }

  [part="media"] {
    display: grid;
    place-items: center;
    inline-size: 3.5rem;
    block-size: 3.5rem;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
    margin-block-end: var(--vu-space-1);
  }

  [part="media"][hidden] {
    display: none;
  }

  :host:not(:has([slot="media"])) [part="media"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="media"])) [part="media"] {
    display: none;
  }

  [part="heading"] {
    margin: 0;
    font-size: var(--welcome-heading);
    font-weight: var(--vu-font-weight-semibold, 600);
    line-height: var(--vu-line-height-sm, 1.25);
  }

  [part="description"] {
    margin: 0;
    max-inline-size: 32rem;
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-md, 1.5);
    color: color-mix(in oklab, var(--vu-color-foreground) 68%, transparent);
  }

  [part="actions"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-2);
    justify-content: center;
    margin-block-start: var(--vu-space-2);
  }

  [part="actions"][hidden] {
    display: none;
  }

  :host:not(:has([slot="actions"])) [part="actions"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="actions"])) [part="actions"] {
    display: none;
  }

  [hidden] {
    display: none !important;
  }
`;
