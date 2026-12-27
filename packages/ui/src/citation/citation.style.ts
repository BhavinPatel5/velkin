import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { sourceBadgeStyles } from "../internals/ai/source-styles.js";

export const citationStyles = [
  sourceBadgeStyles,
  css`
    /* Inline-flex drops whitespace from the template, so the chip sits tight against punctuation. */
    :host {
      display: inline-flex;
      vertical-align: 0.1em;
      font-family: var(--vu-font-sans);
    }

    :host([hidden]) {
      display: none !important;
    }

    vu-tooltip {
      --tooltip-max-width: min(20rem, 80vw);
    }

    [part="chip"] {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      block-size: 1.25em;
      padding-inline: var(--vu-space-1-5);
      border-radius: var(--vu-radius-full);
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-muted);
      font-size: 0.75em;
      font-weight: var(--vu-font-weight-medium);
      line-height: 1;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
        color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    [part="chip"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing('[part="chip"]:focus-visible')}

    /* Also while the pointer is on the sources: the card is in the top layer, where hovering it
       does not count as hovering the tooltip. */
    @media (hover: hover) {
      [part="chip"]:hover,
      vu-tooltip:has(> [part="card"]:hover) [part="chip"] {
        background: var(--vu-color-fill);
        color: var(--vu-color-foreground);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      [part="chip"] {
        transition-duration: var(--vu-duration-instant);
      }
    }

    .more {
      opacity: 0.8;
      direction: ltr;
      unicode-bidi: isolate;
    }

    [part="card"] {
      display: grid;
      gap: var(--vu-space-3);
      font-size: var(--vu-font-size-xs);
    }

    .source {
      display: grid;
      gap: var(--vu-space-1);
    }

    .source + .source {
      padding-block-start: var(--vu-space-3);
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    }

    .site {
      display: flex;
      align-items: center;
      gap: var(--vu-space-1-5);
      color: var(--vu-color-muted);
    }

    .title {
      color: var(--vu-color-foreground);
      font-weight: var(--vu-font-weight-semibold);
      text-decoration: none;
    }

    a.title:hover {
      text-decoration: underline;
    }

    a.title:focus-visible {
      outline: none;
      border-radius: 2px;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing("a.title:focus-visible")}

    .snippet {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      color: var(--vu-color-muted);
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
    }
  `,
];
