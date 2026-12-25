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
    /* Inactive links / separators: opacity tokens (subtle 0.75, muted 0.45). */
    --breadcrumb-link-opacity: var(--vu-opacity-subtle);
    --breadcrumb-separator-opacity: var(--vu-opacity-muted);
  }

  /* Links are compact chrome items: a 24px target (WCAG 2.5.8 without the spacing exception),
     family hover / press tints, outer focus ring, control radius. */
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
    color: var(--vu-color-foreground);
    opacity: var(--breadcrumb-separator-opacity);
    user-select: none;
    font-size: 1em;
    line-height: 1;
  }
  /* Always a chevron (path-control style); chevron-forward mirrors itself in RTL (vu-icon),
     so it points toward the leaf. */
  [part="separator"] vu-icon {
    font-size: 0.875em;
  }
  :host([first]) [part="separator"] {
    display: none;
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
    color: color-mix(
      in oklab,
      var(--vu-color-foreground) calc(var(--breadcrumb-link-opacity) * 100%),
      transparent
    );
  }

  ${chromeItem({ item: 'a[part="link"]' })}

  @media (hover: hover) {
    a[part="link"]:hover {
      color: var(--vu-color-foreground);
    }
  }
  a[part="link"]:is(:active, :focus-visible) {
    color: var(--vu-color-foreground);
  }

  :host([current]) [part="link"] {
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-semibold);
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
      --breadcrumb-link-opacity: 1;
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
