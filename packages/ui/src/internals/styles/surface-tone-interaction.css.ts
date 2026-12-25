import { css } from "lit";

/** Host hover/active + surface stack for nested list/table/tree children (one surface level). */
export const surfaceToneInteractionHost = css`
  :host {
    --surface-tone-hover: var(--vu-color-surface-hover);
    --surface-tone-active: var(--vu-color-surface-active);
    --host-surface-bg: var(--vu-color-surface);
    --host-surface-header-bg: var(--vu-color-surface-secondary);
  }
`;

/** Relay host surface/hover to common light-DOM children inside Role C/D shells. */
export const surfaceToneChildRelay = css`
  ::slotted(vu-list),
  ::slotted(vu-listitem),
  ::slotted(vu-tree),
  ::slotted(vu-data-table),
  ::slotted(vu-nav-panel),
  ::slotted(vu-pagination) {
    --list-surface-bg: var(--host-surface-bg);
    --dt-row-bg: var(--host-surface-bg);
    --dt-header-bg: var(--host-surface-bg);
    --dt-group-bg: var(--host-surface-bg);
    --tree-row-bg: var(--host-surface-bg);
  }
`;
