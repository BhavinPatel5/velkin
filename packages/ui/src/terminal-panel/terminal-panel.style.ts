import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const terminalPanelStyles = css`
  ${pressFeedbackTokens}
  :host {
    display: block;
    min-block-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    min-block-size: 0;
    background: var(--vu-color-background);
  }

  .bar {
    display: flex;
    align-items: center;
    gap: 2px;
    min-block-size: calc(var(--vu-spacing) * 8);
    padding-inline: var(--vu-space-1);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="tabs"] {
    position: relative;
    display: flex;
    gap: 2px;
    min-inline-size: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }

  [role="tab"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    block-size: calc(var(--vu-spacing) * 6);
    padding-inline: var(--vu-space-2);
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }

  .selected [role="tab"] {
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  /* The fill on its way to the pressed tab, which leaves its own out meanwhile. */
  .mark {
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-fill-secondary);
  }

  .tab-wrap {
    position: relative;
  }

  @media not (forced-colors: active) {
    [data-gliding] .selected [role="tab"] {
      background: transparent;
    }
  }

  @media (hover: hover) {
    [role="tab"]:hover,
    .tool:hover {
      color: var(--vu-color-foreground);
    }

    .tool:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .exit {
    padding: 0 var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill);
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-2xs);
  }

  .grow {
    flex: 1 1 auto;
  }

  .tool {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    cursor: pointer;
  }

  .tool[aria-pressed="true"] {
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  .tool:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  /* Both sit in a box that clips, so their ring is drawn inside. */
  [role="tab"]:focus-visible,
  [part="output"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }

  ${forcedColorsFocusRing('[role="tab"]:focus-visible, .tool:focus-visible, [part="output"]:focus-visible')}

  .panes {
    display: grid;
    flex: 1 1 auto;
    min-block-size: 0;
  }

  .panes.split {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .panes.split [part="pane"] + [part="pane"] {
    border-inline-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="pane"] {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    min-inline-size: 0;
  }

  [part="output"] {
    flex: 1 1 auto;
    min-block-size: 0;
    margin: 0;
    padding: var(--vu-space-2) var(--vu-space-3);
    overflow: auto;
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-xs);
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .prompt {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    padding: var(--vu-space-1) var(--vu-space-3) var(--vu-space-2);
    font-family: var(--vu-font-mono);
  }

  .cwd {
    flex: 0 0 auto;
    color: var(--vu-color-accent-text);
  }

  [part="input"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  [part="input"]:focus-visible {
    outline: none;
  }

  .prompt:focus-within .cwd {
    color: var(--vu-color-foreground);
  }

  .exited,
  .agent-note {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-1-5) var(--vu-space-3);
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    color: var(--vu-color-muted);
  }

  .empty {
    margin: var(--vu-space-4);
    color: var(--vu-color-muted);
  }

  /* Terminal text is always left-to-right, also inside right-to-left layouts. */
  [part="output"],
  .prompt {
    direction: ltr;
    text-align: left;
  }

  ${pressFeedback(".tool")}
`;
