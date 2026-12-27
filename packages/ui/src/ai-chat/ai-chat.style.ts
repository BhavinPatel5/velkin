import { css } from "lit";
import { chatSurfaceHost } from "../internals/ai/chat-surface.css.js";

export const aiChatStyles = css`
  ${chatSurfaceHost}

  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    font-size: var(--chat-surface-font);
    color: var(--chat-surface-fg);
    min-block-size: 24rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    flex: 1;
    box-sizing: border-box;
    block-size: 100%;
    min-block-size: inherit;
    background: color-mix(
      in oklab,
      var(--chat-surface-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--chat-surface-fg);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--chat-surface-radius);
    box-shadow: var(--chat-surface-shadow);
    overflow: hidden;
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
  }

  [part="toolbar"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-2) var(--chat-surface-chrome-pad);
    justify-content: flex-end;
    /* A clear bar on the chat surface, separated by a hairline only. */
    border-block-end: var(--vu-border-width) solid var(--chat-surface-separator);
  }

  [part="suggestions"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-2);
    padding: var(--vu-space-2) var(--chat-surface-chrome-pad) var(--vu-space-3);
    border-block-end: var(--vu-border-width) solid var(--chat-surface-separator);
  }

  :host:not(:has([slot="suggestions"])) [part="suggestions"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="suggestions"])) [part="suggestions"] {
    display: none;
  }

  vu-chat {
    flex: 1;
    min-block-size: 0;
    /* Inner thread is flush inside the AI shell — avoid double borders/shadows.
       Its header / composer chrome tints from the secondary (soft) surface. */
    --chat-surface-bg: var(--vu-color-surface-secondary);
    --chat-surface-fg: var(--vu-color-surface-secondary-foreground);
    --chat-surface-shadow: none;
    --chat-surface-radius: 0;
  }

  vu-chat::part(base) {
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
  }

  [hidden] {
    display: none !important;
  }
`;
