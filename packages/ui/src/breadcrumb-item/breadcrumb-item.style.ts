import { css } from "lit";
import { chromeItem, chromeItemTokens } from "../internals/styles/chrome-item.css.js";

export const breadcrumbItemStyles = css`
  ${chromeItemTokens}

  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--breadcrumb-item-gap, var(--vu-space-1-5));
    font-family: var(--vu-font-sans);
    font-size: var(--breadcrumb-font-size, var(--vu-font-size-sm));
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-foreground);
    min-inline-size: 0;

    --breadcrumb-link-gap: var(--vu-space-1-25);
    font-weight: var(--vu-font-weight-medium);
    --breadcrumb-separator-opacity: 1;
  }

  /* Links are compact chrome items: a 24px target (WCAG 2.5.8 without the spacing exception),
     outer focus ring, control radius. */
  :host,
  :host([size]) {
    --chrome-item-block-size: var(--vu-target-min);
    --chrome-item-px: var(--vu-space-1-25);
    --chrome-item-gap: var(--breadcrumb-link-gap);
  }

  :host([size="sm"]) {
    --breadcrumb-font-size: var(--vu-font-size-xs);
    --breadcrumb-item-gap: var(--vu-space-1);
    --breadcrumb-link-gap: var(--vu-space-1);
    --chrome-item-px: var(--vu-space-1);
  }
  :host([size="md"]) {
    --breadcrumb-font-size: var(--vu-font-size-sm);
  }
  :host([size="lg"]) {
    --breadcrumb-font-size: var(--vu-font-size-md);
    --breadcrumb-item-gap: var(--vu-space-2);
    --breadcrumb-link-gap: var(--vu-space-1-5);
    --chrome-item-block-size: var(--vu-control-height-compact-md);
    --chrome-item-px: var(--vu-space-1-5);
  }

  [part="separator"] {
    display: inline-flex;
    align-items: center;
    color: var(--vu-color-muted);
    opacity: var(--breadcrumb-separator-opacity);
    user-select: none;
    font-size: 1em;
    line-height: 1;
  }
  /* Always a chevron (path-control style); chevron-forward mirrors itself in RTL (vu-icon),
     so it points toward the leaf. */
  [part="separator"] vu-icon {
    font-size: 0.75em;
  }
  :host([first]) [part="separator"] {
    display: none;
  }
  /* The first label lines up with the content edge; its hit area extends past it. */
  :host([first]) [part="link"] {
    margin-inline-start: calc(var(--chrome-item-px) * -1);
  }
  :host([first]) [part="separator"][hidden] {
    display: none;
  }

  [part="link"] {
    display: inline-flex;
    align-items: center;
    gap: var(--breadcrumb-link-gap);
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: var(--chrome-item-block-size);
    padding-inline: var(--chrome-item-px);
    color: inherit;
    text-decoration: none;
    border-radius: var(--chrome-item-radius);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  a[part="link"] {
    cursor: pointer;
    color: var(--vu-color-muted);
  }

  ${chromeItem({ item: 'a[part="link"]' })}

  /* A crumb is a link: hover underlines it, the press firms the line up. */
  a[part="link"] {
    --chrome-item-hover-bg: transparent;
    --chrome-item-press-scale: 1;
    text-underline-offset: 0.25em;
  }
  @media (hover: hover) {
    a[part="link"]:hover [part="content"] {
      text-decoration: underline color-mix(in oklab, var(--vu-color-muted) 50%, transparent);
    }
  }
  a[part="link"]:active [part="content"] {
    text-decoration: underline var(--vu-color-muted);
  }

  :host([current]) [part="link"] {
    color: var(--vu-color-foreground);
    cursor: default;
  }

  /* The link / span is inert-equivalent while disabled (no href, aria-disabled); the host keeps
     hit testing so the disabled cursor shows (rule 20: never pointer-events on the host). */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }
  /* A disabled parent trail already dims once: don't stack separator / item opacity under it. */
  :host([groupdisabled]) {
    --breadcrumb-separator-opacity: 1;
  }
  :host([disabled][groupdisabled]) {
    opacity: 1;
  }

  [part="content"] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-inline-size: 0;
    /* Room for the hover underline inside the clip, without changing the layout. */
    padding-block-end: 0.25em;
    margin-block-end: -0.25em;
  }

  [part="start"] {
    display: inline-flex;
    align-items: center;
    flex: none;
    color: currentColor;
  }

  [part="start"][hidden] {
    display: none;
  }

  :host:not(:has([slot="start"])) [part="start"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="start"] {
    display: none;
  }

  @media (prefers-contrast: more) {
    :host {
      --breadcrumb-separator-opacity: 1;
    }
    a[part="link"]:focus-visible {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
  }

  /* Opacity is not "transparency": keep the disabled dim and add a grayscale cue. */
  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    :host([current]) [part="link"] {
      color: CanvasText;
      forced-color-adjust: none;
    }
    :host([disabled]) [part="link"] {
      color: GrayText;
    }
    [part="separator"] {
      color: CanvasText;
    }
  }
`;
