import { css } from "lit";

/**
 * Drag-and-drop recipe for data-table, data-iterator, tree, kanban and file drop zones.
 *
 * Class contract (add / remove in TS; no per-component colours):
 * - `.vu-drag-source`   the original item while it is being dragged (dimmed in place);
 * - `.vu-drag-dim`      items that cannot accept the current drag;
 * - `.vu-drag-ghost`    an in-shadow ghost (ghosts appended to `document.body` get the same
 *                       look inline from `createDragGhost` in `internals/utils/drag-ghost.ts`);
 * - `.vu-drop-before` / `.vu-drop-after`   insertion line on the block-start / block-end edge;
 *   add `.vu-drop-axis-inline` for horizontal layouts (line on the inline edges);
 * - `.vu-drop-zone` + `[data-drop-active]`  a container that accepts drops / is hovered.
 *
 * Drop lines are pseudo-elements: the target must be positioned (`position: relative`).
 * The settle animation after drop is a FLIP (`flipLayout`) at `--drag-settle-duration`.
 */
export const dragDropTokens = css`
  :host {
    --drag-source-opacity: var(--vu-opacity-drag-source);
    --drag-dim-opacity: var(--vu-opacity-muted);
    --drag-ghost-shadow: var(--vu-shadow-drag);
    --drag-ghost-radius: var(--vu-radius-surface);
    --drop-line-size: var(--vu-border-width-emphasis);
    --drop-line-color: var(--vu-color-accent);
    --drop-zone-bg: var(--vu-color-accent-soft);
    --drop-zone-border: var(--vu-color-accent);
    --drop-zone-border-width: var(--vu-border-width-emphasis);
    --drag-settle-duration: var(--vu-duration-normal);
  }
`;

export const dragDropStyles = css`
  .vu-drag-source {
    opacity: var(--drag-source-opacity);
  }

  .vu-drag-dim {
    opacity: var(--drag-dim-opacity);
  }

  .vu-drag-ghost {
    position: fixed;
    inset: 0 auto auto 0;
    margin: 0;
    z-index: var(--vu-z-max);
    pointer-events: none;
    box-shadow: var(--drag-ghost-shadow);
    border-radius: var(--drag-ghost-radius);
    cursor: grabbing;
    will-change: translate;
  }

  .vu-drop-before::before,
  .vu-drop-after::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset-inline: 0;
    block-size: var(--drop-line-size);
    background: var(--drop-line-color);
    border-radius: var(--vu-radius-full);
    pointer-events: none;
  }

  .vu-drop-before::before {
    inset-block-start: calc(var(--drop-line-size) / -2);
  }

  .vu-drop-after::after {
    inset-block-end: calc(var(--drop-line-size) / -2);
  }

  .vu-drop-axis-inline.vu-drop-before::before,
  .vu-drop-axis-inline.vu-drop-after::after {
    inset-inline: auto;
    inset-block: 0;
    inline-size: var(--drop-line-size);
    block-size: auto;
  }

  .vu-drop-axis-inline.vu-drop-before::before {
    inset-inline-start: calc(var(--drop-line-size) / -2);
  }

  .vu-drop-axis-inline.vu-drop-after::after {
    inset-inline-end: calc(var(--drop-line-size) / -2);
  }

  /* Outline, not border: the zone never changes size when a drag enters. */
  .vu-drop-zone[data-drop-active] {
    background-color: var(--drop-zone-bg);
    outline: var(--drop-zone-border-width) dashed var(--drop-zone-border);
    outline-offset: calc(-1 * var(--drop-zone-border-width));
  }

  @media (forced-colors: active) {
    .vu-drop-before::before,
    .vu-drop-after::after {
      forced-color-adjust: none;
      background: Highlight;
    }

    .vu-drop-zone[data-drop-active] {
      outline-color: Highlight;
    }

    .vu-drag-ghost {
      outline: var(--vu-border-width) solid CanvasText;
    }
  }
`;
