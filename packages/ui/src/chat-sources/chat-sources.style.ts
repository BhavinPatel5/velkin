import { css } from "lit";
import { foldStyles } from "../internals/ai/fold.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { sourceBadgeStyles } from "../internals/ai/source-styles.js";

export const chatSourcesStyles = [
  sourceBadgeStyles,
  foldStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
    }

    [part="trigger"] {
      display: inline-flex;
      align-items: center;
      gap: var(--vu-space-1-5);
      padding: var(--vu-space-1) var(--vu-space-2);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-full);
      background: transparent;
      color: var(--vu-color-muted);
      font: inherit;
      font-size: var(--vu-font-size-xs);
      font-weight: var(--vu-font-weight-normal);
      cursor: pointer;
    }

    @media (hover: hover) {
      [part="trigger"]:hover {
        background: var(--vu-color-default);
        color: var(--vu-color-foreground);
      }
    }

    [part="trigger"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing('[part="trigger"]:focus-visible')}

    .chevron {
      font-size: 0.75rem;
      transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    :host([open]) .chevron {
      transform: rotate(90deg);
    }

    :host(:dir(rtl):not([open])) .chevron {
      transform: scaleX(-1);
    }

    .stack {
      display: inline-flex;
      gap: 2px;
    }

    .stack .source-badge {
      background: var(--vu-color-surface);
    }

    [part="list"] {
      margin-block-start: var(--vu-space-2);
      padding: var(--vu-space-1);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-xl);
      background: var(--vu-color-surface);
      font-size: var(--vu-font-size-sm);
    }

    .sources {
      display: grid;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    [part="source"] {
      display: flex;
      align-items: baseline;
      gap: var(--vu-space-2);
      padding: var(--vu-space-2);
    }

    [part="source"] + [part="source"] {
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    }

    .num {
      flex: 0 0 auto;
      min-inline-size: 1rem;
      color: var(--vu-color-muted);
      font-size: var(--vu-font-size-xs);
      font-variant-numeric: tabular-nums;
      line-height: var(--vu-line-height-sm);
    }

    .body {
      display: grid;
      gap: var(--vu-space-half);
      min-inline-size: 0;
    }

    .title {
      overflow: hidden;
      color: var(--vu-color-foreground);
      font-weight: var(--vu-font-weight-medium);
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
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

    .site {
      display: inline-flex;
      align-items: center;
      gap: var(--vu-space-1-5);
      color: var(--vu-color-muted);
      font-size: var(--vu-font-size-xs);
    }

    .snippet {
      display: -webkit-box;
      margin: 0;
      overflow: hidden;
      color: var(--vu-color-muted);
      font-size: var(--vu-font-size-xs);
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    @media (prefers-reduced-motion: reduce) {
      .chevron {
        transition: none;
      }
    }
  `,
];
