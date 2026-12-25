import { css } from "lit";
import { tabSegmentStyles } from "../tab/internals/tab-segment.style.js";

/* The segment (`.btn`) recipe is shared with <vu-tab> prop-mode segments (tabSegmentStyles). */
export const tabItemStyles = css`
  :host {
    display: inline-flex;
    vertical-align: top;
    font-family: var(--vu-font-sans);
  }

  ${tabSegmentStyles}

  [part="icon"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  [part="icon"][hidden] {
    display: none;
  }

  .label {
    display: inline-block;
    /* Shrinks inside a narrow (block) segment and ends with an ellipsis instead of a hard clip. */
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 1;
    max-width: none;
  }

  .label[hidden] {
    display: none;
  }

  :host([labelcollapsed]) .label {
    opacity: 0;
    max-width: 0;
  }

  /*
   * iconOnly / orientation / block are relayed from <vu-tab> as reflected
   * properties (the host-context selector is unsupported in Firefox and Safari).
   */
  :host([icononly]) .label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  :host([orientation="vertical"]) {
    display: block;
    width: 100%;
  }

  :host([orientation="vertical"]) .btn {
    width: 100%;
    justify-content: flex-start;
  }

  /* The segment's button fills the item, so the label centres when the track gives every segment
     the widest width (equal segments); a content-sized item is unchanged. */
  :host(:not([orientation="vertical"])) .btn {
    flex: 1 1 auto;
  }

  :host([block]:not([orientation="vertical"])) {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([block]:not([orientation="vertical"])) .btn {
    width: 100%;
  }

  :host([orientation="vertical"][labelcollapsed]) .label {
    max-width: none;
    max-height: 0;
  }
`;
