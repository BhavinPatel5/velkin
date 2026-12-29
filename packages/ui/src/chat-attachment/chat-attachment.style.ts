import { css } from "lit";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const chatAttachmentStyles = css`
  ${drawnMarkStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    max-inline-size: 100%;
    vertical-align: top;
    --attachment-lead: 32px;
    --attachment-font-size: var(--vu-font-size-sm);
  }

  :host([size="sm"]) {
    --attachment-lead: 26px;
    --attachment-font-size: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --attachment-lead: 40px;
    --attachment-font-size: var(--vu-font-size-md);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    max-inline-size: 100%;
    padding: var(--vu-space-1-5);
    padding-inline-end: var(--vu-space-1);
    background: var(--vu-color-surface);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    animation: attachment-enter var(--vu-duration-enter) var(--vu-ease-out-cubic) both;
  }

  :host([status="failed"]) [part="base"] {
    border-color: color-mix(in oklab, var(--vu-color-danger) 45%, var(--vu-color-border));
  }

  [part="file"] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vu-space-2-5);
    min-inline-size: 0;
    padding-inline-end: var(--vu-space-1-5);
    border-radius: calc(var(--vu-radius-xl) - var(--vu-space-1-5));
    color: inherit;
    text-decoration: none;
  }

  a[part="file"] {
    cursor: pointer;
  }

  a[part="file"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('a[part="file"]:focus-visible')}

  @media (hover: hover) {
    a[part="file"]:hover [part="name"] {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  }

  /* Leading tile: thumbnail, file glyph or progress ring, one square size. */
  .file-fallback,
  [part="progress"],
  ::slotted([slot="preview"]) {
    flex: 0 0 auto;
    inline-size: var(--attachment-lead);
    block-size: var(--attachment-lead);
    border-radius: var(--vu-radius-md);
  }

  .file-fallback {
    display: grid;
    place-items: center;
    font-size: calc(var(--attachment-lead) * 0.5);
    color: var(--vu-color-muted);
    background: var(--vu-color-default);
  }

  :host([status="failed"]) .file-fallback {
    color: var(--vu-color-danger-soft-foreground);
    background: var(--vu-color-danger-soft);
  }

  :host([status="queued"]) .file-fallback {
    color: var(--vu-color-muted);
    background: var(--vu-color-fill-secondary);
  }

  ::slotted([slot="preview"]) {
    object-fit: cover;
    overflow: hidden;
  }

  /* No line box around the thumbnail, which would push it up. */
  [part="preview"] {
    display: flex;
    flex: none;
  }

  :host:not(:has([slot="preview"])) [part="preview"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="preview"])) [part="preview"] {
    display: none;
  }

  :host:has([slot="preview"]) .file-fallback,
  :host([data-vu-slots][data-vu-slots~="preview"]) .file-fallback {
    display: none;
  }

  [part="progress"] {
    display: grid;
    place-items: center;
    background: var(--vu-color-fill-secondary);
  }

  .ring {
    inline-size: 60%;
    block-size: 60%;
    transform: rotate(-90deg);
    fill: none;
    stroke-width: 2.5;
  }

  .track {
    stroke: color-mix(in oklab, var(--vu-color-muted) 30%, transparent);
  }

  .value {
    stroke: var(--vu-color-accent);
    stroke-linecap: round;
    stroke-dasharray: 100;
    transition: stroke-dashoffset var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* Upload finished: the ring closes, a tick draws in its place, then the file shows again. */
  .done {
    position: absolute;
    inset-block-start: calc(50% - var(--attachment-lead) / 2);
    inset-inline-start: 0;
    display: grid;
    place-items: center;
    inline-size: var(--attachment-lead);
    block-size: var(--attachment-lead);
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-surface);
    pointer-events: none;
    animation: done-leave var(--vu-duration-normal) var(--vu-ease-in-out-cubic)
      calc(var(--vu-duration-slow) + 2 * var(--vu-duration-moment)) forwards;
  }
  .done > * {
    grid-area: 1 / 1;
  }
  .done::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--vu-color-success-soft);
    animation: done-tint var(--vu-duration-slow) var(--vu-ease-out-cubic);
  }
  .done .ring {
    z-index: 1;
    animation: done-ring var(--vu-duration-slow) var(--vu-ease-out-cubic) var(--vu-duration-normal)
      both;
  }
  .done .value {
    animation: done-close var(--vu-duration-normal) var(--vu-ease-out-cubic) forwards;
  }
  .done .drawn-mark {
    z-index: 1;
    font-size: calc(var(--attachment-lead) * 0.55);
    color: var(--vu-color-success-soft-foreground);
  }
  .done .drawn-mark[data-drawn] path {
    transition-delay: var(--vu-duration-normal);
  }

  [part="meta"] {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    gap: 1px;
  }

  [part="name"] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--attachment-font-size);
    line-height: 1.25;
    font-weight: var(--vu-font-weight-medium);
    unicode-bidi: plaintext;
  }

  [part="detail"] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--vu-font-size-xs);
    line-height: 1.25;
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
    unicode-bidi: plaintext;
  }

  /* Text that reads left to right still starts beside the icon. */
  :host(:dir(rtl)) [part="name"],
  :host(:dir(rtl)) [part="detail"] {
    text-align: right;
  }

  :host([status="failed"]) [part="detail"] {
    color: var(--vu-color-danger-text);
  }

  [part="retry"],
  [part="remove"] {
    flex: 0 0 auto;
  }

  /* Secondary controls: glyphs in the muted label colour. */
  [part="retry"] vu-icon,
  [part="remove"] vu-icon {
    color: var(--vu-color-muted);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes attachment-enter {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }

  @keyframes done-close {
    to {
      stroke: var(--vu-color-success);
      stroke-dashoffset: 0;
    }
  }
  @keyframes done-ring {
    to {
      opacity: 0;
      scale: 1.3;
    }
  }
  @keyframes done-tint {
    from {
      background: var(--vu-color-fill-secondary);
    }
  }
  @keyframes done-leave {
    to {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .done {
      display: none;
    }

    [part="base"] {
      animation-name: attachment-fade;
    }

    .value {
      transition: none;
    }

    @keyframes attachment-fade {
      from {
        opacity: 0;
      }
    }
  }
`;
