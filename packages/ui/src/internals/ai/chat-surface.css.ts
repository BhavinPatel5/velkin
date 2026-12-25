import { css } from "lit";

/**
 * Shared Role C surface tokens for `vu-chat` / `vu-ai-chat` shells.
 * One look: normal surface weight, elevated shadow, `--vu-radius-surface` corners.
 * Override `--chat-surface-radius` on the host to change the shell corner.
 */
export const chatSurfaceHost = css`
  :host {
    --chat-surface-bg: var(--vu-color-surface);
    --chat-surface-fg: var(--vu-color-surface-foreground);
    --chat-surface-separator: var(--vu-color-separator);
    --chat-surface-shadow: var(--vu-shadow-surface);
    --chat-surface-radius: var(--vu-radius-surface);
    --chat-surface-pad: var(--vu-space-3-5);
    --chat-surface-gap: var(--vu-space-3);
    --chat-surface-chrome-pad: var(--vu-space-3);
    --chat-surface-font: var(--vu-font-size-md);
  }

  :host([size="sm"]) {
    --chat-surface-pad: var(--vu-space-2-5);
    --chat-surface-gap: var(--vu-space-2);
    --chat-surface-chrome-pad: var(--vu-space-2);
    --chat-surface-font: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    --chat-surface-pad: var(--vu-space-5);
    --chat-surface-gap: var(--vu-space-4);
    --chat-surface-chrome-pad: var(--vu-space-4);
    --chat-surface-font: var(--vu-font-size-lg);
  }
`;
