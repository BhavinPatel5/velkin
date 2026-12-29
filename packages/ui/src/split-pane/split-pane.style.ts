import { css } from "lit";

export const splitPaneStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    --split-pane-divider-color: var(--vu-color-separator);
    --divider-hover: color-mix(
      in oklab,
      var(--split-pane-divider-color),
      var(--vu-color-foreground) 15%
    );
    --split-hit: 8px;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    grid-template-columns: var(--split-start) 0 minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
  }

  :host([orientation="vertical"]) [part="base"] {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: var(--split-start) 0 minmax(0, 1fr);
  }

  [part="start"],
  [part="end"] {
    min-inline-size: 0;
    min-block-size: 0;
    overflow: auto;
  }

  [part="start"][inert],
  [part="end"][inert] {
    visibility: hidden;
  }

  /* A zero-width track: the hairline is drawn by the divider, the hit area spills over the panes. */
  [part="divider"] {
    position: relative;
    z-index: 1;
    cursor: col-resize;
    touch-action: none;
    outline: none;
  }

  :host([orientation="vertical"]) [part="divider"] {
    cursor: row-resize;
  }

  [part="divider"]::before,
  [part="divider"]::after {
    content: "";
    position: absolute;
  }

  /* Hit area. */
  [part="divider"]::before {
    inset-block: 0;
    inset-inline: calc(var(--split-hit) / -2);
  }

  :host([orientation="vertical"]) [part="divider"]::before {
    inset-inline: 0;
    inset-block: calc(var(--split-hit) / -2);
  }

  /* Visible line: a hairline that thickens and darkens under the pointer, turns soft accent while
     dragged and accent on keyboard focus. */
  [part="divider"]::after {
    inset-block: 0;
    inset-inline-start: -0.5px;
    inline-size: 1px;
    background: var(--split-pane-divider-color);
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  :host([orientation="vertical"]) [part="divider"]::after {
    inset-inline: 0;
    inset-block-start: -0.5px;
    inline-size: auto;
    block-size: 1px;
  }

  /* The 1px line plus a 0.5px ring on each side reads as 2px without animating its size. */
  @media (hover: hover) {
    [part="divider"]:hover::after {
      transition-delay: var(--vu-duration-fast);
      background: var(--divider-hover);
      box-shadow: 0 0 0 0.5px var(--divider-hover);
    }
  }

  [part="divider"]:focus-visible::after {
    background: var(--vu-color-accent);
    box-shadow: 0 0 0 0.5px var(--vu-color-accent);
  }

  /* After focus: a drag also focuses the divider. */
  .dragging [part="divider"]::after {
    background: var(--vu-color-accent-soft-hover);
    box-shadow: 0 0 0 0.5px var(--vu-color-accent-soft-hover);
  }

  .dragging {
    user-select: none;
    cursor: col-resize;
  }

  :host([orientation="vertical"]) .dragging {
    cursor: row-resize;
  }

  :host([disabled]) [part="divider"] {
    cursor: default;
    pointer-events: none;
  }

  /* A finger needs more than the 8px that suit a mouse. */
  @media (pointer: coarse) {
    :host {
      --split-hit: var(--vu-target-min);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="divider"]::after {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [part="divider"]::after {
      background: CanvasText;
    }

    [part="divider"]:focus-visible::after {
      background: Highlight;
    }
  }
`;
