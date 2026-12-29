import { css } from "lit";

/** Canonical Role C′ overlay panel + row tokens; alias per host (`--dropdown-pad`, `--navbar-menu-pad`, …). */
export const menuOverlayCohesionHost = css`
  --menu-overlay-bg: color-mix(
    in oklab,
    var(--vu-color-overlay) var(--vu-overlay-fill, 85%),
    transparent
  );
  --menu-overlay-fg: var(--vu-color-overlay-foreground);
  --menu-overlay-hover: var(--vu-color-overlay-hover);
  /* No visible edge: depth comes from the shadow. */
  --menu-overlay-border: var(--vu-border-width) solid var(--vu-color-overlay-edge);
  --menu-overlay-shadow: var(--vu-shadow-overlay);
  --menu-overlay-blur: var(--vu-overlay-blur, var(--vu-blur-md));
  --menu-overlay-backdrop-filter: blur(var(--menu-overlay-blur))
    saturate(var(--vu-glass-saturate, 1));
  --menu-overlay-pad: var(--vu-space-1-5);
  --menu-overlay-radius: var(--vu-radius-menu);
  --menu-overlay-row-pad-block: var(--vu-space-1-5);
  --menu-overlay-row-pad-inline: var(--vu-space-2-5);
  --menu-overlay-row-font-size: var(--vu-font-size-sm);
  /* Menu rows: 36px (row-height-md) — rows size from pad + type with this floor. */
  --menu-overlay-row-min-block-size: var(--vu-row-height-md);
  /* One floor for chrome flyouts (navbar, menubar, breadcrumb, adaptive-bar overflow): 13.75rem at 4px spacing. */
  --menu-overlay-min-inline-size: calc(var(--vu-spacing) * 55);
`;

/** Host `size` scales overlay pad, radius, and row typography — not chrome-only props. */
export const menuOverlayCohesionSize = css`
  :host([size="sm"]) {
    --menu-overlay-pad: var(--vu-space-1);
    --menu-overlay-row-pad-block: var(--vu-space-1);
    --menu-overlay-row-pad-inline: var(--vu-space-2);
    --menu-overlay-row-font-size: var(--vu-font-size-xs);
    --menu-overlay-row-min-block-size: var(--vu-row-height-sm);
  }

  :host([size="lg"]) {
    --menu-overlay-pad: var(--vu-space-2);
    --menu-overlay-row-pad-block: var(--vu-space-2);
    --menu-overlay-row-pad-inline: var(--vu-space-3);
    --menu-overlay-row-font-size: var(--vu-font-size-md);
    --menu-overlay-row-min-block-size: var(--vu-row-height-lg);
  }
`;
