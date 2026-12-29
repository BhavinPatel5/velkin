import { css } from "lit";

/**
 * Canonical `size` metrics for Role A (action), Role E (field), Role D (chrome) plus the
 * compact, row, thumb, indicator and dismiss contracts.
 * Import once per host; alias component vars (`--btn-py`, `--inp-py`, …) to `--vu-csm-*`.
 * `size` adjusts padding, type and hit target. Field corners (`--vu-csm-field-radius`) are the same
 * at every size (12px at the default radius); capsule controls stay capsules at every size.
 *
 * Heights are authoritative (one height per size): shells use
 * `block-size: var(--vu-csm-*-min-block-size)` with `padding-block: 0` and centred content.
 * Padding must never make a control taller than its token; multi-line variants opt out.
 */
export const controlSizeMetricsTokens = css`
  :host {
    /* Role A — buttons, icon buttons, FAB, segmented / pagination items (same type as Role E, so a button beside a field matches). */
    --vu-csm-action-py: var(--vu-space-1-5);
    --vu-csm-action-px: var(--vu-space-4);
    --vu-csm-action-gap: var(--vu-space-2);
    --vu-csm-action-min-block-size: var(--vu-control-height-md);
    --vu-csm-action-font-size: var(--vu-font-size-sm);
    --vu-csm-action-icon-size: var(--vu-font-size-md);
    --vu-csm-action-spinner-size: var(--vu-font-size-md);

    /* Role E — inputs, counters, combobox, date-field, OTP/serial cells (14px text; 16px on touch). */
    --vu-csm-field-py: var(--vu-space-2);
    --vu-csm-field-px: var(--vu-space-3);
    --vu-csm-field-gap: var(--vu-space-1-5);
    --vu-csm-field-min-block-size: var(--vu-control-height-md);
    --vu-csm-field-font-size: var(--vu-font-size-sm);
    --vu-csm-field-icon-size: var(--vu-font-size-md);
    --vu-csm-field-btn-px: var(--vu-space-2);
    --vu-csm-field-radius: calc(var(--vu-radius) * 1.5);

    /* Compact controls — chips, tags, compact toggles. */
    --vu-csm-compact-min-block-size: var(--vu-control-height-compact-md);

    /* Rows — list-item, menu / dropdown rows, tree, data-table, iterator. */
    --vu-csm-row-min-block-size: var(--vu-row-height-md);

    /* Role D — navbar, appbar, menubar, adaptive-bar shells; condensed = one step down. */
    --vu-csm-chrome-min-block-size: var(--vu-chrome-height-md);
    --vu-csm-chrome-condensed-block-size: var(--vu-chrome-height-sm);
    --vu-csm-chrome-font-size: var(--vu-font-size-sm);

    /* Value thumbs (slider, range, colour planes) and loaders (spinner, progress ring). */
    --vu-csm-thumb-size: var(--vu-thumb-size-md);
    --vu-csm-indicator-size: var(--vu-indicator-size-md);

    /* Minimum hit area for any visual smaller than it (pseudo-element hit box). */
    --vu-csm-target-min: var(--vu-target-min);

    /* Dismiss / close controls — one step smaller than Role A hit targets. */
    --vu-csm-dismiss-size: var(--vu-control-height-compact-md);
    --vu-csm-dismiss-icon-size: var(--vu-font-size-sm);
  }

  :host([size="sm"]) {
    --vu-csm-action-py: var(--vu-space-1-25);
    --vu-csm-action-px: var(--vu-space-3);
    --vu-csm-action-gap: var(--vu-space-2);
    --vu-csm-action-min-block-size: var(--vu-control-height-sm);
    --vu-csm-action-font-size: var(--vu-font-size-sm);
    --vu-csm-action-icon-size: var(--vu-font-size-md);
    --vu-csm-action-spinner-size: var(--vu-font-size-md);

    --vu-csm-field-py: var(--vu-space-1-25);
    --vu-csm-field-px: var(--vu-space-3);
    --vu-csm-field-gap: var(--vu-space-1-5);
    --vu-csm-field-min-block-size: var(--vu-control-height-sm);
    --vu-csm-field-font-size: var(--vu-font-size-sm);
    --vu-csm-field-icon-size: var(--vu-font-size-md);
    --vu-csm-field-btn-px: var(--vu-space-1-5);
    --vu-csm-field-radius: calc(var(--vu-radius) * 1.5);

    --vu-csm-compact-min-block-size: var(--vu-control-height-compact-sm);
    --vu-csm-row-min-block-size: var(--vu-row-height-sm);

    --vu-csm-chrome-min-block-size: var(--vu-chrome-height-sm);
    --vu-csm-chrome-condensed-block-size: var(--vu-control-height-md);
    --vu-csm-chrome-font-size: var(--vu-font-size-xs);

    --vu-csm-thumb-size: var(--vu-thumb-size-sm);
    --vu-csm-indicator-size: var(--vu-indicator-size-sm);

    --vu-csm-dismiss-size: var(--vu-control-height-compact-sm);
    --vu-csm-dismiss-icon-size: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --vu-csm-action-py: var(--vu-space-2-5);
    --vu-csm-action-px: var(--vu-space-4);
    --vu-csm-action-gap: var(--vu-space-2);
    --vu-csm-action-min-block-size: var(--vu-control-height-lg);
    --vu-csm-action-font-size: var(--vu-font-size-md);
    --vu-csm-action-icon-size: var(--vu-font-size-md);
    --vu-csm-action-spinner-size: var(--vu-font-size-md);

    --vu-csm-field-py: var(--vu-space-2-5);
    --vu-csm-field-px: var(--vu-space-3);
    --vu-csm-field-gap: var(--vu-space-1-5);
    --vu-csm-field-min-block-size: var(--vu-control-height-lg);
    --vu-csm-field-font-size: var(--vu-font-size-md);
    --vu-csm-field-icon-size: var(--vu-font-size-md);
    --vu-csm-field-btn-px: var(--vu-space-2-5);
    --vu-csm-field-radius: calc(var(--vu-radius) * 1.5);

    --vu-csm-compact-min-block-size: var(--vu-control-height-compact-lg);
    --vu-csm-row-min-block-size: var(--vu-row-height-lg);

    --vu-csm-chrome-min-block-size: var(--vu-chrome-height-lg);
    --vu-csm-chrome-condensed-block-size: var(--vu-chrome-height-md);
    --vu-csm-chrome-font-size: var(--vu-font-size-md);

    --vu-csm-thumb-size: var(--vu-thumb-size-lg);
    --vu-csm-indicator-size: var(--vu-indicator-size-lg);

    --vu-csm-dismiss-size: var(--vu-control-height-compact-lg);
    --vu-csm-dismiss-icon-size: var(--vu-font-size-md);
  }

  /* Touch: text under 16px makes iOS zoom the page when a field takes focus. */
  @media (pointer: coarse) {
    :host,
    :host([size="sm"]) {
      --vu-csm-field-font-size: var(--vu-font-size-md);
    }
  }
`;
