import { css } from "lit";
import { uncover, uncoverTokens } from "../styles/uncover.css.js";

/**
 * `.fold > div > panel`: a panel that uncovers while `.fold` has `data-visible`. A closed one skips
 * layout and paint of its content, since a long chat holds many.
 */
export const foldStyles = css`
  ${uncoverTokens}
  ${uncover(".fold")}

  .fold > * {
    min-inline-size: 0;
    /* Room for the focus ring of a control at the edge. */
    overflow: clip;
    overflow-clip-margin: var(--vu-space-1);
    content-visibility: hidden;
    transition:
      translate var(--presence-exit) var(--presence-ease-out),
      content-visibility var(--presence-exit) allow-discrete;
  }

  .fold[data-visible] > * {
    content-visibility: visible;
    transition:
      translate var(--presence-enter) var(--presence-ease-in),
      content-visibility var(--presence-enter) allow-discrete;
  }

  @media (prefers-reduced-motion: reduce) {
    .fold > *,
    .fold[data-visible] > * {
      transition: content-visibility var(--presence-exit) allow-discrete;
    }
  }
`;
