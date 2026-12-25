import { css } from "lit";
import { surfaceToneInteractionHost } from "./surface-tone-interaction.css.js";

/** Role E soft fill (one level; no per-instance tone) — map `--fc-soft*` to a component prefix. */
export const fieldToneSoftHost = css`
  ${surfaceToneInteractionHost}

  :host {
    --fc-soft: var(--vu-color-field-hover);
    --fc-soft-fg: var(--vu-color-field-foreground);
    --fc-soft-hover: var(--vu-color-field-active);
  }
`;
