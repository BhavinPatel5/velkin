import { css } from "lit";

/**
 * Shared Role E field chrome tokens: one borderless field read by fill and shadow. There is no per-field
 * variant or tone; a strict 3:1 edge is an app-wide choice (`--vu-color-field-border`) and
 * `prefers-contrast: more`. Shared Role E tokens (`--fc-*`); map to a component prefix in `*.style.ts`.
 *
 * Tokens only: the shell itself (edge, hover, focus, invalid) is painted by `fieldShell`
 * (`internals/styles/field-shell.css.ts`), and the invalid ring lives in `fieldValidationStyles`.
 */
export const fieldChromeVariantStyles = css`
  :host {
    --fc-interaction-color: var(--vu-color-accent);
    --fc-bg: var(--vu-color-field);
    --fc-fg: var(--vu-color-field-foreground);
    /* No idle edge; hover tints one in (field-shell). */
    --fc-border: var(--vu-border-width) solid var(--vu-color-field-border);
    --fc-border-bottom: 0;
    --fc-shadow: var(--vu-shadow-field);
    --fc-radius: var(--vu-csm-field-radius, var(--vu-control-radius-md));
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) {
    --fc-interaction-color: var(--vu-color-danger);
  }
`;
