import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Role D chrome items: navbar links, menubar triggers, adaptive-item, nav-panel rows,
 * breadcrumb links, pagination items in a bar.
 *
 * Hover / open tints are currentColor-relative (`--vu-color-hover-tint` / `--vu-color-active-tint`),
 * so they read on transparent bars over dark heroes and on custom `--navbar-fg` alike.
 * The focus ring is an outer `--vu-focus-ring`; the scroller recipes below keep it unclipped.
 */
export const chromeItemTokens = css`
  :host {
    --chrome-item-block-size: var(--vu-control-height-md);
    --chrome-item-px: var(--vu-space-3);
    --chrome-item-gap: var(--vu-space-1-5);
    --chrome-item-radius: var(--vu-control-radius-sm);
    --chrome-item-hover-bg: var(--vu-color-hover-tint);
    --chrome-item-active-bg: var(--vu-color-active-tint);
    --chrome-item-press-nudge: 1px;
    --chrome-item-focus-ring: var(--vu-focus-ring);
    /* Room for the outer 2px focus ring (with slack) inside a clipping scroller. */
    --chrome-focus-room: var(--vu-space-1);
    --chrome-item-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      translate var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  :host([size="sm"]) {
    --chrome-item-block-size: var(--vu-control-height-sm);
    --chrome-item-px: var(--vu-space-2-5);
  }

  :host([size="lg"]) {
    --chrome-item-block-size: var(--vu-control-height-lg);
    --chrome-item-px: var(--vu-space-4);
  }
`;

export interface ChromeItemSelectors {
  /** Item element(s). */
  item: string;
  /** Full "open / pressed-in" selector (menu trigger with its flyout open). Default `<item>[aria-expanded="true"]`. */
  open?: string;
  /** Full disabled selector. Default `<item>:is(:disabled, [aria-disabled="true"])`. */
  disabled?: string;
}

/** Chrome item paint + states. Selectors are static author strings. */
export function chromeItem(selectors: ChromeItemSelectors): CSSResult {
  const i = `:is(${selectors.item})`;
  const item = unsafeCSS(i);
  const open = unsafeCSS(selectors.open ?? `${i}[aria-expanded="true"]`);
  const disabled = unsafeCSS(selectors.disabled ?? `${i}:is(:disabled, [aria-disabled="true"])`);
  return css`
    ${item} {
      box-sizing: border-box;
      align-items: center;
      gap: var(--chrome-item-gap);
      block-size: var(--chrome-item-block-size);
      padding-block: 0;
      padding-inline: var(--chrome-item-px);
      border-radius: var(--chrome-item-radius);
      transition: var(--chrome-item-transition);
    }

    @media (hover: hover) {
      ${item}:hover {
        background-color: var(--chrome-item-hover-bg);
      }
    }

    ${open},
    ${item}:active {
      background-color: var(--chrome-item-active-bg);
    }

    ${item}:active {
      translate: 0 var(--chrome-item-press-nudge);
    }

    ${item}:focus-visible {
      outline: none;
      box-shadow: var(--chrome-item-focus-ring);
    }

    ${disabled} {
      background-color: transparent;
      translate: none;
      opacity: var(--vu-opacity-disabled-control);
      cursor: var(--vu-cursor-disabled, not-allowed);
    }

    @media (prefers-reduced-motion: reduce) {
      ${item} {
        transition-duration: var(--vu-duration-instant);
      }

      ${item}:active {
        translate: none;
      }
    }

    @media (forced-colors: active) {
      ${item}:focus-visible {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-border-width);
        box-shadow: none;
      }

      ${open} {
        outline: var(--vu-border-width) solid CanvasText;
      }
    }
  `;
}

/**
 * Horizontally scrolling item strip (overflowing navbar / tab list). A scroller clips both axes,
 * so the block padding gives the outer ring room and the negative margin keeps the bar height.
 */
export function chromeScroller(scroller: string): CSSResult {
  return css`
    ${unsafeCSS(`:is(${scroller})`)} {
      overflow-x: auto;
      overflow-y: hidden;
      padding-block: var(--chrome-focus-room);
      margin-block: calc(-1 * var(--chrome-focus-room));
      padding-inline: var(--chrome-focus-room);
      scroll-padding-inline: var(--chrome-focus-room);
      scrollbar-width: none;
    }
  `;
}

/**
 * Non-scrolling strip that must clip overflowing content (e.g. while measuring overflow):
 * `overflow: clip` + `overflow-clip-margin` lets the ring paint past the box.
 */
export function chromeClip(strip: string): CSSResult {
  return css`
    ${unsafeCSS(`:is(${strip})`)} {
      overflow: clip;
      overflow-clip-margin: var(--chrome-focus-room);
    }
  `;
}
