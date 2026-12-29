import { css } from "lit";

export const linkStyles = css`
  /* Inline and without a line height of its own, so a paragraph keeps its lines. */
  :host {
    display: inline;
    --link-color: var(--vu-color-foreground);
    --link-gap: 0.25em;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([color="default"]) {
    --link-color: inherit;
  }
  :host([color="success"]) {
    --link-color: var(--vu-color-success-text);
  }
  :host([color="warning"]) {
    --link-color: var(--vu-color-warning-text);
  }
  :host([color="danger"]) {
    --link-color: var(--vu-color-danger-text);
  }

  :host([size="sm"]) {
    font-size: var(--vu-font-size-sm);
  }
  :host([size="md"]) {
    font-size: var(--vu-font-size-md);
  }
  :host([size="lg"]) {
    font-size: var(--vu-font-size-lg);
  }

  [part="base"] {
    color: var(--link-color);
    font-weight: var(--vu-font-weight-medium);
    border-radius: var(--vu-radius-sm);
    text-decoration-line: underline;
    text-decoration-thickness: from-font;
    text-decoration-color: color-mix(in oklab, currentColor 50%, transparent);
    text-underline-offset: 0.25em;
    transition: text-decoration-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    --link-line: currentColor;
  }
  /* A link that is plain at rest gets a quiet line on hover and a firmer one while pressed. */
  :host([underline="hover"]) [part="base"] {
    --link-line: color-mix(in oklab, var(--vu-color-muted) 50%, transparent);
  }
  :host([underline="hover"]) [part="base"]:active {
    --link-line: var(--vu-color-muted);
  }

  :host([color="default"]) [part="base"] {
    color: inherit;
  }

  /* A link on its own is one box and a 24px target. */
  :host([size]) [part="base"] {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--vu-target-min);
    vertical-align: middle;
  }
  :host([size]) [part="label"] {
    min-inline-size: 0;
  }

  :host(:is([underline="hover"], [underline="none"])) [part="base"] {
    text-decoration-color: transparent;
  }

  [part="base"][href] {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  /* The line at full strength, drawn from the reading edge. The fill is cut to the shape of the
     underline, so it follows the text over several lines and leaves the same gaps for descenders. */
  @supports (background-clip: text) or (-webkit-background-clip: text) {
    [part="label"] {
      /* Room for a line below the text box, without changing the layout. */
      padding-block-end: 0.15em;
      margin-block-end: -0.15em;
      background: linear-gradient(var(--link-line), var(--link-line)) no-repeat 0 100% / 0 0.45em;
      -webkit-background-clip: text;
      background-clip: text;
      transition: background-size var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }
    :host(:dir(rtl)) [part="label"] {
      background-position: 100% 100%;
    }
  }

  @media (hover: hover) {
    :host(:not([underline="none"])) [part="base"][href]:hover {
      text-decoration-color: var(--link-line);
      /* Takes over when the line is drawn; browsers that do not cut it out get it from here. */
      transition-delay: var(--vu-duration-normal);
    }
    :host(:not([underline="none"])) [part="base"][href]:hover [part="label"] {
      background-size: 100% 0.45em;
      transition-duration: var(--vu-duration-slow);
    }
  }
  :host([underline="always"]) [part="base"][href]:focus-visible {
    text-decoration-color: currentColor;
    transition: none;
  }

  [part="base"]:focus-visible {
    /* The usual ring is flush and would touch the letters. */
    outline: 2px solid var(--vu-color-focus);
    outline-offset: 2px;
  }

  :host([disabled]) [part="base"] {
    cursor: var(--vu-cursor-disabled);
    opacity: var(--vu-opacity-disabled-control);
  }

  ::slotted([slot="start"]) {
    margin-inline-end: var(--link-gap);
  }
  ::slotted([slot="end"]) {
    margin-inline-start: var(--link-gap);
  }

  /* The word joiner keeps the icon on the line of the last word. */
  .glyph {
    white-space: nowrap;
  }
  .glyph::before {
    content: "\\2060";
  }
  [part="icon"] {
    margin-inline-start: var(--link-gap);
    font-size: 0.875em;
    /* Smaller than the text, so it needs less than the icon's own drop to sit level with it. */
    vertical-align: -0.1em;
  }

  /* Keeps the hidden text in the scroll box of the link; against the page it would lengthen it. */
  .note {
    position: relative;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="base"],
    [part="label"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [part="label"] {
      background: none;
    }
    [part="base"][href] {
      color: LinkText;
    }
    [part="base"]:not([href]) {
      color: GrayText;
      opacity: 1;
    }
    [part="base"]:focus-visible {
      outline-color: CanvasText;
    }
  }
`;
