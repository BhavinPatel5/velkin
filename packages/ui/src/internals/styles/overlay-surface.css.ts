import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Role C′ floating surface: dropdown, context-menu, popover, tooltip, dialog, drawer, tutorial,
 * notification / toast, date + colour picker panels, combobox listbox.
 *
 * One recipe: overlay fill (glass-aware), paired foreground, hairline `--vu-color-overlay-edge` stroke, overlay
 * shadow, overlay radius and a padding scale (`--vu-overlay-pad`, sm / md / lg).
 * Menu hosts that already import `menuOverlayCohesionHost` alias the menu tokens instead:
 * `--overlay-surface-bg: var(--menu-overlay-bg)` etc. (rule 61).
 */
export const overlaySurfaceTokens = css`
  :host {
    /* Padding scale — matches the menu panel inset (rule 30: 1-5 md, 1 sm, 2 lg). */
    --vu-overlay-pad-sm: var(--vu-space-1);
    --vu-overlay-pad-md: var(--vu-space-1-5);
    --vu-overlay-pad-lg: var(--vu-space-2);
    --vu-overlay-pad: var(--vu-overlay-pad-md);

    --overlay-surface-bg: color-mix(
      in oklab,
      var(--vu-color-overlay) var(--vu-overlay-fill, 85%),
      transparent
    );
    --overlay-surface-fg: var(--vu-color-overlay-foreground);
    --overlay-surface-border: var(--vu-border-width) solid var(--vu-color-overlay-edge);
    --overlay-surface-shadow: var(--vu-shadow-overlay);
    --overlay-surface-radius: var(--vu-radius-overlay);
    --overlay-surface-pad: var(--vu-overlay-pad);
    --overlay-surface-backdrop-filter: var(--vu-overlay-backdrop-filter, none);
  }

  :host([size="sm"]) {
    --vu-overlay-pad: var(--vu-overlay-pad-sm);
  }

  :host([size="lg"]) {
    --vu-overlay-pad: var(--vu-overlay-pad-lg);
  }
`;

/**
 * Modal surfaces (dialog, drawer, lightbox) sit one elevation step higher.
 * Nest inside `:host { … }` or a rule: selector-less fragment.
 */
export const overlaySurfaceModal = css`
  --overlay-surface-shadow: var(--vu-shadow-modal);
`;

/** Paint `panel` (static selector list) as an overlay surface. */
export function overlaySurface(panel: string): CSSResult {
  const p = unsafeCSS(`:is(${panel})`);
  return css`
    ${p} {
      box-sizing: border-box;
      background-color: var(--overlay-surface-bg);
      color: var(--overlay-surface-fg);
      border: var(--overlay-surface-border);
      border-radius: var(--overlay-surface-radius);
      box-shadow: var(--overlay-surface-shadow);
      padding: var(--overlay-surface-pad);
      backdrop-filter: var(--overlay-surface-backdrop-filter);
      -webkit-backdrop-filter: var(--overlay-surface-backdrop-filter);
    }

    @media (prefers-reduced-transparency: reduce) {
      ${p} {
        background-color: var(--vu-color-overlay);
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
      }
    }

    @media (forced-colors: active) {
      ${p} {
        border-color: CanvasText;
      }
    }
  `;
}
