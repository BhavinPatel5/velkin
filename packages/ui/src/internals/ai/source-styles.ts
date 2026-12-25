import { css } from "lit";

/** Letter badge used in place of a site icon. */
export const sourceBadgeStyles = css`
  .source-badge {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1rem;
    block-size: 1rem;
    border-radius: var(--vu-radius-xs);
    background: var(--vu-color-fill);
    color: var(--vu-color-foreground);
    font-size: 0.625rem;
    font-weight: var(--vu-font-weight-semibold);
    line-height: 1;
  }
`;
