import { css } from "lit";
import { segmentTrackRadiusTokens } from "../internals/styles/segment-track-radius.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { forcedColorsIndicator } from "../internals/styles/forced-colors.css.js";
import { tabSegmentStyles } from "./internals/tab-segment.style.js";

export const tabStyles = css`
  ${controlSizeMetricsTokens}

  :host {
    display: inline-block;
    font-family: var(--vu-font-sans);
    --tab-gap: 0;
    /* Labels change colour on the clock of the thumb (tab-thumb.ts): half way as it passes. */
    --tab-anim-ms: var(--vu-duration-normal);
    --tab-anim-ease: var(--vu-ease-out-cubic);
    /* Raised light capsule thumb (theme segment token) on a neutral gray track, heavier label. */
    --tab-thumb-bg: var(--vu-color-segment);
    --tab-active-fg: var(--vu-color-segment-foreground);
    --tab-thumb-border: var(--vu-border-width) solid transparent;
    --tab-thumb-shadow: 0 3px 6px -2px var(--vu-shadow-key), 0 0 0 0.5px var(--vu-shadow-ambient);
    --tab-radius: var(--vu-radius-full);
    /* Opaque so the thumb never reads through it (see tests/visual/tab.spec.ts). */
    --tab-bg: var(--vu-color-surface-tertiary);
    --tab-pad: var(--vu-space-half);
    --tab-shadow: var(--vu-shadow-field);
    --tab-btn-gap: var(--vu-csm-action-gap);
    /* Unselected segments get the family currentColor hover tint. */
    --tab-hover-bg: var(--vu-color-hover-tint);
    --segment-radius: var(--tab-radius);
    --segment-track-pad: var(--tab-pad);
    ${segmentTrackRadiusTokens}
    --tab-track-radius: var(--segment-track-radius);
    --tab-segment-radius: var(--segment-item-radius);
    /* Size contract: the track is the Role A action height (28 / 34 / 44, like vu-button and
       pagination items); segments fill it minus the track inset. Default size is md. */
    --tab-track-block-size: var(--vu-csm-action-min-block-size);
    --tab-font-size: var(--vu-csm-action-font-size);
    --tab-item-pad: 0 var(--vu-space-3-5);
    --tab-item-min-w: var(--vu-control-height-md);
    --tab-item-min-h: calc(var(--tab-track-block-size) - 2 * var(--tab-pad));
  }

  :host([radius="md"]) {
    --tab-radius: var(--vu-control-radius-md);
  }
  :host([radius="full"]) {
    --tab-radius: var(--vu-radius-full);
    --tab-track-radius: var(--vu-radius-full);
    --tab-segment-radius: var(--vu-radius-full);
  }

  /* Vertical stacks are tall/narrow — full outer pill caps look oversized vs inner thumb. */
  :host([radius="full"][orientation="vertical"]) {
    --tab-track-radius: var(--vu-control-radius-lg);
    --tab-segment-radius: var(--vu-radius-full);
  }

  :host([size="sm"]) {
    --tab-item-pad: 0 var(--vu-space-2-5);
    --tab-item-min-w: var(--vu-control-height-sm);
  }

  :host([size="md"]) {
    --tab-item-pad: 0 var(--vu-space-3-5);
    --tab-item-min-w: var(--vu-control-height-md);
  }

  :host([size="lg"]) {
    --tab-item-pad: 0 var(--vu-space-4);
    --tab-item-min-w: var(--vu-control-height-lg);
  }

  .wrap {
    position: relative;
    display: inline-flex;
    box-sizing: border-box;
    gap: var(--tab-gap);
    padding: var(--tab-pad);
    border-radius: var(--tab-track-radius);
    background: var(--tab-bg);
    box-shadow: var(--tab-shadow);
    --tab-indicator-x: 0;
    --tab-indicator-y: 0;
    --tab-indicator-w: var(--vu-space-0);
    --tab-indicator-h: var(--vu-space-0);
    --tab-indicator-opacity: 0;
  }

  /* Equal segments, as UISegmentedControl: every segment is as wide as the widest label (a
     content-sized row read as uneven buttons). Block and vertical keep their own layout. */
  :host(:not([block]):not([orientation="vertical"])) .wrap {
    display: inline-grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
  }
  /* ::slotted() cannot sit inside :is(), so the two selectors stay separate. */
  :host(:not([block]):not([orientation="vertical"])) .btn,
  :host(:not([block]):not([orientation="vertical"])) ::slotted(vu-tab-item) {
    inline-size: 100%;
    min-inline-size: 0;
  }

  :host([orientation="vertical"]) .wrap {
    flex-direction: column;
    width: max-content;
    min-width: var(--item-min-w);
  }

  :host([orientation="vertical"]) .btn {
    width: 100%;
    justify-content: flex-start;
  }

  :host([orientation="vertical"]) ::slotted(vu-tab-item) {
    width: 100%;
  }

  :host([block]) {
    display: block;
    width: 100%;
  }

  :host([block]) .wrap {
    display: flex;
    width: 100%;
  }

  :host([block][orientation="vertical"]) .wrap {
    min-width: 0;
  }

  :host([block][orientation="horizontal"]) .btn {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
  }

  :host([block][orientation="horizontal"]) ::slotted(vu-tab-item) {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
  }

  ::slotted(vu-tab-item) {
    flex: 0 0 auto;
    box-sizing: border-box;
  }

  slot[hidden] {
    display: none;
  }

  .indicator {
    position: absolute;
    /* Physical origin on purpose: tab-thumb.ts measures the offset from the track's top-left
       padding-box corner in both writing directions. Without it the static position is the
       inline-start edge (the right edge in RTL) and the thumb lands on the wrong segment. */
    top: 0;
    left: 0;
    box-sizing: border-box;
    border-radius: var(--tab-segment-radius);
    border: var(--tab-thumb-border);
    background: var(--tab-thumb-bg);
    box-shadow: var(--tab-thumb-shadow);
    pointer-events: none;
    z-index: 0;
    /* Resting geometry; the slide animates translate + real width/height (never scale) in tab-thumb.ts. */
    width: var(--tab-indicator-w);
    height: var(--tab-indicator-h);
    transform: translate(var(--tab-indicator-x), var(--tab-indicator-y));
    opacity: var(--tab-indicator-opacity);
    transition: none;
  }

  ${tabSegmentStyles}

  :host([icononly]) .label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* Host disabled dims via .btn[disabled] only — do not also fade .wrap. */
  :host([disabled]) .btn {
    cursor: not-allowed;
  }

  .label {
    display: inline-block;
    /* Shrinks inside a narrow (block) segment and ends with an ellipsis instead of a hard clip. */
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 1;
    max-width: none;
  }

  .label[data-hidden="true"] {
    opacity: 0;
    max-width: 0;
  }

  :host([orientation="vertical"]) .label[data-hidden="true"] {
    max-width: none;
    max-height: 0;
  }

  @media (prefers-contrast: more) {
    .wrap {
      box-shadow: none;
      border: var(--vu-border-width-emphasis) solid var(--vu-color-border);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .wrap {
      background: var(--vu-color-surface-secondary);
      box-shadow: none;
    }

    .btn[disabled] {
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    .wrap {
      background: Canvas;
      box-shadow: none;
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
  }

  /* Forced colours drop the background thumb: repaint it Highlight and pair the label. */
  ${forcedColorsIndicator(".indicator")}
`;
