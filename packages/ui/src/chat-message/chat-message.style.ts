import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const chatMessageStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);

    --chat-msg-bg: var(--vu-color-surface-secondary);
    --chat-msg-fg: var(--vu-color-surface-secondary-foreground);
    --chat-msg-edge: transparent;
    --chat-msg-shadow: none;
    --chat-msg-radius: var(--vu-radius-xl);
    --chat-msg-pad-block: var(--vu-space-2-5);
    --chat-msg-pad-inline: var(--vu-space-3-5);
    --chat-msg-gap: var(--vu-space-2);
    --chat-msg-font: var(--vu-font-size-md);
    --chat-msg-max: min(100%, 40rem);
    --chat-msg-meta: var(--vu-color-muted);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* The user's turn is a quiet neutral bubble in the normal text colour. */
  :host([from="user"]) {
    --chat-msg-bg: var(--vu-color-surface-tertiary);
    --chat-msg-fg: var(--vu-color-foreground);
    --chat-msg-edge: transparent;
  }

  /* The assistant's turn has no bubble: its text and any cards (reasoning, tools, plans) sit
     directly in the thread, aligned with the name above, so cards never nest in a card. */
  :host([from="assistant"]) {
    --chat-msg-bg: transparent;
    --chat-msg-fg: var(--vu-color-foreground);
    --chat-msg-edge: transparent;
    --chat-msg-shadow: none;
  }

  :host([from="system"]) {
    --chat-msg-bg: transparent;
    --chat-msg-fg: color-mix(in oklab, var(--vu-color-foreground) 78%, transparent);
    --chat-msg-edge: var(--vu-color-border);
    --chat-msg-max: min(100%, 32rem);
  }

  :host([size="sm"]) {
    --chat-msg-pad-block: var(--vu-space-2);
    --chat-msg-pad-inline: var(--vu-space-2-5);
    --chat-msg-gap: var(--vu-space-1-5);
    --chat-msg-font: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    --chat-msg-pad-block: var(--vu-space-3-5);
    --chat-msg-pad-inline: var(--vu-space-4);
    --chat-msg-gap: var(--vu-space-3);
    --chat-msg-font: var(--vu-font-size-lg);
  }

  [part="base"] {
    display: flex;
    align-items: flex-start;
    gap: var(--chat-msg-gap);
    max-inline-size: 100%;
  }

  :host([from="user"]) [part="base"] {
    flex-direction: row-reverse;
  }

  :host([from="system"]) [part="base"] {
    justify-content: center;
  }

  [part="avatar"] {
    flex: none;
  }

  /* In a very narrow panel the text gets the whole width; the name above still says who wrote it. */
  .narrow [part="avatar"] {
    display: none;
  }

  :host:not(:has([slot="avatar"])) [part="avatar"]:not(.has-fallback) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="avatar"])) [part="avatar"]:not(.has-fallback) {
    display: none;
  }

  :host:not(:has([slot="header"])) [part="header"]:not(.has-text),
  :host([data-vu-slots]:not([data-vu-slots~="header"])) [part="header"]:not(.has-text) {
    display: none;
  }

  :host:not(:has([slot="quote"])) [part="quote"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="quote"])) [part="quote"] {
    display: none;
  }

  :host:not(:has(> :not([slot]))) [part="body"]:not(.has-text),
  :host([data-vu-slots]:not([data-vu-slots~="default"])) [part="body"]:not(.has-text) {
    display: none;
  }

  :host:not(:has([slot="actions"])) [part="actions"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="actions"])) [part="actions"] {
    display: none;
  }

  :host:not(:has([slot="footer"])) [part="footer"],
  :host([data-vu-slots]:not([data-vu-slots~="footer"])) [part="footer"] {
    display: none;
  }

  [part="stack"] {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-1);
    max-inline-size: var(--chat-msg-max);
    min-inline-size: 0;
  }

  :host([from="user"]) [part="stack"] {
    align-items: flex-end;
  }

  /* Assistant turns fill the space beside the avatar, so wide cards (diffs, code) scroll inside it. */
  :host([from="assistant"]) [part="stack"] {
    flex: 1 1 0;
  }

  [part="body"] {
    min-inline-size: 0;
  }

  :host([from="system"]) [part="stack"] {
    align-items: center;
  }

  [part="header"],
  [part="meta"] {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--vu-space-2);
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-sm, 1.35);
    color: var(--chat-msg-meta);
  }

  /* Beside an avatar the name line is as tall as the avatar, so the two share one centre. */
  [part="base"]:not(.narrow) > [part="avatar"].has-fallback + [part="stack"],
  :host([data-vu-slots~="avatar"]) [part="base"]:not(.narrow) > [part="stack"] {
    --chat-msg-header-size: 2rem;
    --chat-msg-header-pull: var(--vu-space-1);
  }

  [part="header"] {
    align-content: center;
    min-block-size: var(--chat-msg-header-size, auto);
    /* The taller line already holds the space below the name. */
    margin-block-end: calc(-1 * var(--chat-msg-header-pull, 0px));
  }

  [part="header"] > span {
    font-weight: var(--vu-font-weight-medium, 500);
    color: color-mix(in oklab, var(--vu-color-foreground) 82%, transparent);
  }

  [part="status"] {
    font-weight: var(--vu-font-weight-medium, 500);
  }

  :host([status="error"]) [part="status"] {
    color: var(--vu-color-danger-text);
  }

  :host([status="streaming"]) [part="status"],
  :host([status="pending"]) [part="status"] {
    color: var(--vu-color-accent-text);
  }

  [part="body"] {
    position: relative;
    background: color-mix(in oklab, var(--chat-msg-bg) var(--vu-surface-fill, 100%), transparent);
    color: var(--chat-msg-fg);
    border: var(--vu-border-width) solid var(--chat-msg-edge);
    border-radius: var(--chat-msg-radius);
    padding: var(--chat-msg-pad-block) var(--chat-msg-pad-inline);
    font-size: var(--chat-msg-font);
    line-height: var(--vu-line-height-md, 1.5);
    word-break: break-word;
    box-shadow: var(--chat-msg-shadow);
    transition:
      background var(--vu-duration-fast) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  :host([from="assistant"]) [part="body"] {
    padding-inline: 0;
  }

  :host([from="system"]) [part="body"] {
    border-style: dashed;
    text-align: center;
    font-size: var(--vu-font-size-sm);
  }

  :host([streaming]) [part="body"]::after {
    content: "";
    display: inline-block;
    inline-size: 0.4em;
    block-size: 1em;
    margin-inline-start: 0.15em;
    vertical-align: -0.1em;
    border-radius: var(--vu-radius-sm);
    background: currentColor;
    opacity: 0.55;
    animation: vu-chat-caret var(--vu-duration-spin) var(--vu-ease-linear) infinite;
  }

  :host([status="error"]) [part="body"] {
    --chat-msg-bg: var(--vu-color-danger-soft);
    --chat-msg-fg: var(--vu-color-danger-soft-foreground);
    --chat-msg-edge: var(--vu-color-danger);
  }

  [part="quote"] {
    align-self: stretch;
    border-inline-start: 3px solid var(--vu-color-accent);
    background: color-mix(in oklab, var(--vu-color-accent-soft) 55%, transparent);
    border-radius: 0 var(--vu-radius-md) var(--vu-radius-md) 0;
    padding: var(--vu-space-1-5) var(--vu-space-2-5);
    margin-block-end: var(--vu-space-1);
    font-size: var(--vu-font-size-sm);
    color: color-mix(in oklab, var(--vu-color-foreground) 72%, transparent);
  }

  [part="actions"],
  [part="footer"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    transition: opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="actions"] {
    opacity: 0.72;
  }

  /* Text stays readable: a quiet colour, not a faded one. */
  [part="footer"] {
    color: var(--vu-color-muted);
  }

  :host(:hover) [part="actions"],
  :host(:focus-within) [part="actions"],
  [part="actions"]:focus-within {
    opacity: 1;
  }

  [hidden] {
    display: none !important;
  }

  @keyframes vu-chat-caret {
    0%,
    49% {
      opacity: 0.55;
    }
    50%,
    100% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="body"] {
      transition: none;
    }

    :host([streaming]) [part="body"]::after {
      animation: none;
      opacity: 0.45;
    }

    [part="actions"],
    [part="footer"] {
      opacity: 1;
      transition: none;
    }
  }

  /* Edit in place: the bubble widens into a field with Cancel / Send under it. */
  :host([editing]) [part="stack"] {
    flex: 1 1 0;
    max-inline-size: var(--chat-msg-max);
  }

  /* While editing, the field replaces the bubble. */
  :host([editing]) [part="body"] {
    align-self: stretch;
    padding: 0;
    border-color: transparent;
    background: transparent;
    box-shadow: none;
  }

  .editor {
    display: grid;
    gap: var(--vu-space-2);
  }

  [part="edit"] {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: 4.5rem;
    padding: var(--vu-space-2) var(--vu-space-2-5);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-background);
    color: var(--vu-color-foreground);
    font: inherit;
    resize: vertical;
  }

  [part="edit"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-accent);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="edit"]:focus-visible')}

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--vu-space-1-5);
  }

  [part="duration"]::before {
    content: "·";
    margin-inline-end: var(--vu-space-1);
  }

  :host([status="stopped"]) [part="status"] {
    color: var(--vu-color-muted);
  }
`;
