import { css } from "lit";

export const chatTypingStyles = css`
  :host {
    display: inline-block;
    box-sizing: border-box;
  }

  [part="dots"] {
    display: inline-flex;
    gap: var(--vu-space-1);
    align-items: center;
    padding: var(--vu-space-2) var(--vu-space-3);
    /* Same filled bubble as a message, with no outline. */
    background: var(--vu-color-fill-secondary);
    border-radius: var(--vu-radius-lg);
    border-start-start-radius: var(--vu-radius-sm);
  }

  [part="dots"] i {
    display: block;
    inline-size: 0.4rem;
    block-size: 0.4rem;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-foreground);
    opacity: 0.3;
    animation: vu-chat-typing calc(var(--vu-duration-spin) * 1.2) infinite
      var(--vu-ease-in-out-cubic);
  }

  [part="dots"] i:nth-child(2) {
    animation-delay: calc(var(--vu-duration-spin) * 0.15);
  }

  [part="dots"] i:nth-child(3) {
    animation-delay: calc(var(--vu-duration-spin) * 0.3);
  }

  @keyframes vu-chat-typing {
    0%,
    80%,
    100% {
      opacity: 0.25;
      transform: translateY(0);
    }
    40% {
      opacity: 1;
      transform: translateY(-2px);
    }
  }

  /* The reply is here: the dots gather while their copy fades. */
  :host([data-leaving]) [part="dots"] i {
    opacity: 0.55;
    animation: vu-chat-typing-gather var(--vu-duration-normal) var(--vu-ease-out-cubic) both;
  }

  [part="dots"] i:first-child {
    --gather: calc(100% + var(--vu-space-1));
  }

  [part="dots"] i:last-child {
    --gather: calc(-100% - var(--vu-space-1));
  }

  [part="dots"]:dir(rtl) i:first-child {
    --gather: calc(-100% - var(--vu-space-1));
  }

  [part="dots"]:dir(rtl) i:last-child {
    --gather: calc(100% + var(--vu-space-1));
  }

  @keyframes vu-chat-typing-gather {
    to {
      transform: translateX(var(--gather, 0));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="dots"] i {
      animation: none;
      opacity: 0.55;
    }
  }
`;
