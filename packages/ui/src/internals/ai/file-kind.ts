import { css } from "lit";
import { forcedColorsFocusRing } from "../styles/forced-colors.css.js";
import { targetHitBox } from "../styles/icon-button.css.js";
import { msg } from "../utils/localize.js";

/** What happened to a file. */
export type VuFileKind = "added" | "modified" | "deleted" | "renamed" | "untracked";

export const FILE_KIND_LETTER: Record<VuFileKind, string> = {
  added: "A",
  modified: "M",
  deleted: "D",
  renamed: "R",
  untracked: "U",
};

/** Spoken name for a kind letter. */
export function fileKindName(kind: VuFileKind): string {
  switch (kind) {
    case "added":
      return msg("Added", { desc: "File change kind: new file." });
    case "deleted":
      return msg("Deleted", { desc: "File change kind: deleted file." });
    case "renamed":
      return msg("Renamed", { desc: "File change kind: renamed file." });
    case "untracked":
      return msg("Untracked", { desc: "File change kind: not yet tracked." });
    default:
      return msg("Modified", { desc: "File change kind: edited file." });
  }
}

/** Splits "src/billing/plan.ts" into its name and folder. */
export function splitPath(path: string): { base: string; dir: string } {
  const i = path.lastIndexOf("/");
  return i < 0 ? { base: path, dir: "" } : { base: path.slice(i + 1), dir: path.slice(0, i) };
}

/** Kind letter chip, coloured by `data-kind` on the element itself. */
export const fileKindStyles = css`
  .kind {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    border-radius: var(--vu-radius-xs);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-2xs);
    font-weight: var(--vu-font-weight-semibold);
  }

  .kind[data-kind="added"],
  .kind[data-kind="untracked"] {
    background: var(--vu-color-success-soft);
    color: var(--vu-color-success-text);
  }

  .kind[data-kind="modified"] {
    background: var(--vu-color-warning-soft);
    color: var(--vu-color-warning-text);
  }

  .kind[data-kind="deleted"] {
    background: var(--vu-color-danger-soft);
    color: var(--vu-color-danger-text);
  }

  .kind[data-kind="renamed"] {
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-text);
  }
`;

/** Shared row-button reset for list panels. */
export const panelRowStyles = css`
  /* The whole row height is the hit area, as in native lists. */
  .row-btn {
    display: flex;
    flex: 1 1 auto;
    align-self: stretch;
    align-items: center;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .icon-btn {
    position: relative;
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    cursor: pointer;
  }

  .row-btn:focus-visible,
  .icon-btn:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  .row-btn:focus-visible {
    border-radius: var(--vu-radius-sm);
  }

  ${targetHitBox(".icon-btn")}
  ${forcedColorsFocusRing(".row-btn:focus-visible, .icon-btn:focus-visible")}

  @media (hover: hover) {
    .icon-btn:hover {
      background: var(--vu-color-fill);
      color: var(--vu-color-foreground);
    }
  }

  .ellipsis {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .muted {
    color: var(--vu-color-muted);
  }
`;
