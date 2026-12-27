import { css } from "lit";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const timelineItemStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-foreground);
    /* The public --timeline knobs are only read, so one value on vu-timeline reaches every item. */
    --tl-marker: var(--timeline-marker-size, 1.5rem);
    --tl-gap: var(--timeline-gap, var(--vu-space-3));
    --tl-item-gap: var(--timeline-item-gap, var(--vu-space-6));
    --tl-connector: var(--timeline-connector, var(--vu-color-separator));
    --tl-line: 1.5rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    font-size: var(--vu-font-size-sm);
    --tl-marker: var(--timeline-marker-size, 1.125rem);
    --tl-gap: var(--timeline-gap, var(--vu-space-2));
    --tl-item-gap: var(--timeline-item-gap, var(--vu-space-3));
    --tl-line: 1.25rem;
  }

  :host([size="lg"]) {
    font-size: var(--vu-font-size-lg);
    --tl-marker: var(--timeline-marker-size, 1.875rem);
    --tl-gap: var(--timeline-gap, var(--vu-space-4));
    --tl-item-gap: var(--timeline-item-gap, var(--vu-space-8));
    --tl-line: 1.75rem;
  }

  :host([status="complete"]) {
    --tl-connector: var(--timeline-connector, var(--vu-color-accent));
  }

  [part="base"] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: var(--tl-gap);
  }

  [part="rail"] {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--vu-space-1);
  }

  [part="marker"] {
    display: inline-grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    min-inline-size: var(--tl-marker);
    min-block-size: var(--tl-marker);
    border-radius: var(--vu-radius-full);
    font-size: calc(var(--tl-marker) * 0.6);
    line-height: 1;
    color: var(--vu-color-muted);
  }

  .dot {
    box-sizing: border-box;
    inline-size: 0.625rem;
    block-size: 0.625rem;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-muted);
  }

  /* Hollow until reached, so the state does not rest on colour alone. */
  :host([status="pending"]) .dot {
    border: var(--vu-border-width-emphasis) solid var(--vu-color-control-border);
    background: transparent;
  }
  :host([status="active"]) .dot {
    background: var(--vu-color-accent);
    box-shadow: 0 0 0 4px var(--vu-color-accent-soft);
  }

  .filled {
    background: var(--vu-color-fill-secondary);
  }
  :host([status="active"]) .filled {
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
  }
  :host([status="complete"]) .filled {
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
  }
  :host([status="error"]) .filled {
    background: var(--vu-color-danger);
    color: var(--vu-color-danger-foreground);
  }

  [part="connector"] {
    flex: 1 1 auto;
    inline-size: var(--vu-border-width-emphasis);
    min-block-size: var(--vu-space-2);
    margin-block-end: var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--tl-connector);
    transform-origin: top;
  }
  :host(:last-of-type) [part="connector"] {
    display: none;
  }

  [part="body"] {
    min-inline-size: 0;
    /* Centres the first text line on the marker. */
    padding-block-start: max(0px, (var(--tl-marker) - var(--tl-line)) / 2);
    padding-block-end: var(--tl-item-gap);
  }
  :host(:last-of-type) [part="body"] {
    padding-block-end: 0;
  }

  [part="header"] {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--vu-space-2);
    line-height: var(--tl-line);
  }

  [part="heading"] {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-weight: var(--vu-font-weight-semibold);
  }
  :host([status="pending"]) [part="heading"] {
    color: var(--vu-color-muted);
  }

  [part="time"] {
    color: var(--vu-color-muted);
    font-size: 0.875em;
    font-variant-numeric: tabular-nums;
  }
  ${collapseWhenSlotMissing("time", '[part="time"]:not(.has-text)')}

  [part="description"] {
    color: var(--vu-color-muted);
    overflow-wrap: anywhere;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @container (inline-size >= 30rem) {
    :host([layout="alternate"]) [part="base"] {
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    }
    :host([layout="alternate"]) [part="rail"] {
      grid-area: 1 / 2;
    }
    :host([layout="alternate"]) [part="body"] {
      grid-area: 1 / 3;
    }
    :host([layout="alternate"]:nth-of-type(even)) [part="body"] {
      grid-column: 1;
      text-align: end;
    }
    :host([layout="alternate"]:nth-of-type(even)) [part="header"] {
      justify-content: flex-end;
    }
  }

  @media (forced-colors: active) {
    .dot,
    [part="connector"] {
      forced-color-adjust: none;
      background: CanvasText;
    }
    :host([status="pending"]) .dot {
      background: Canvas;
      border-color: GrayText;
    }
    :host([status="active"]) .dot {
      background: Highlight;
    }
    .filled {
      border: var(--vu-border-width) solid CanvasText;
    }
  }
`;
