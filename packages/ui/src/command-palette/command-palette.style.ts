import { css } from "lit";
import { menuGlide } from "../internals/styles/menu-glide.css.js";

export const commandPaletteStyles = css`
  :host {
    display: contents;
    font-family: var(--vu-font-sans);
  }

  dialog {
    position: fixed;
    inset-block-start: min(15vh, 8rem);
    inset-inline: 0;
    margin: 0 auto;
    inline-size: min(36rem, calc(100vw - var(--vu-space-8)));
    max-block-size: min(32rem, calc(100vh - 2 * min(15vh, 8rem)));
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-overlay);
    background: transparent;
    color: var(--vu-color-overlay-foreground);
    overflow: visible;
  }

  dialog::backdrop {
    background: var(--vu-color-backdrop);
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
  }

  dialog[open] {
    animation: palette-in var(--vu-duration-enter) var(--vu-ease-out-fluid) both;
  }

  /* The overlay material shared by menus and popovers. */
  .panel {
    display: flex;
    flex-direction: column;
    max-block-size: inherit;
    border-radius: inherit;
    overflow: hidden;
    /* Nearly opaque: a modal palette sits over a dimmed page, not over content to read through. */
    background: color-mix(in oklab, var(--vu-color-overlay) 96%, transparent);
    -webkit-backdrop-filter: var(--vu-overlay-backdrop-filter);
    backdrop-filter: var(--vu-overlay-backdrop-filter);
    box-shadow:
      0 0 0 var(--vu-border-width) var(--vu-color-overlay-edge),
      var(--vu-shadow-modal);
  }

  [part="search"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2-5);
    padding-inline: var(--vu-space-4);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="search"] vu-icon {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-size: 1.1rem;
  }

  [part="input"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: calc(var(--vu-spacing) * 13);
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--vu-font-size-md);
  }

  /* The field is the dialog's only focus stop and its caret shows focus, as in a search field. */
  [part="input"]:focus-visible {
    outline: none;
  }

  [part="input"]::placeholder {
    color: var(--vu-color-muted);
  }

  [part="list"] {
    position: relative;
    flex: 1 1 auto;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--vu-space-1-5);
    scrollbar-width: thin;
  }

  [part="group"] {
    /* The moving highlight passes behind it. */
    position: relative;
    padding: var(--vu-space-2) var(--vu-space-2-5) var(--vu-space-1);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    color: var(--vu-color-muted);
  }

  .option {
    --option-active-bg: var(--vu-color-accent);
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vu-space-2-5);
    min-block-size: var(--vu-row-height-md);
    padding-inline: var(--vu-space-2-5);
    border-radius: var(--vu-radius-md);
    font-size: var(--vu-font-size-sm);
    cursor: default;
  }

  /* The shared menu highlight: accent fill, label flips. */
  .option[aria-selected="true"] {
    z-index: 1;
    background: var(--option-active-bg);
    color: var(--vu-color-accent-foreground);
  }

  /* Under the mouse one highlight moves from row to row; the rows only change their text. */
  ${menuGlide}
  [part="list"][data-gliding] .option {
    background: transparent;
  }
  [part="list"][data-gliding] :is(.option, .icon, .detail) {
    transition: color var(--vu-duration-instant) var(--vu-ease-linear)
      var(--glide-flip, var(--vu-duration-instant));
  }
  [part="list"][data-gliding] .option[aria-selected="true"] {
    --glide-flip: var(--glide-flip-in);
  }
  /* The row fades itself, so the highlight behind it matches that. */
  [part="list"][data-gliding] .option[aria-disabled="true"] {
    --option-active-bg: color-mix(
      in oklab,
      var(--vu-color-accent) calc(var(--vu-opacity-disabled-control) * 100%),
      transparent
    );
  }

  .option[aria-disabled="true"] {
    opacity: var(--vu-opacity-disabled-control);
  }

  .icon {
    flex: 0 0 auto;
    inline-size: 1rem;
    color: var(--vu-color-muted);
  }

  .option[aria-selected="true"] .icon,
  .option[aria-selected="true"] .detail {
    color: inherit;
  }

  .label {
    flex: 0 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Matched characters are emboldened, not coloured. */
  mark {
    background: none;
    color: inherit;
    font-weight: var(--vu-font-weight-semibold);
  }

  .detail {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-muted);
  }

  .shortcut {
    flex: 0 0 auto;
    margin-inline-start: auto;
  }

  [part="empty"] {
    padding: var(--vu-space-6) var(--vu-space-4);
    text-align: center;
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-muted);
  }

  [part="footer"] {
    display: flex;
    gap: var(--vu-space-4);
    padding: var(--vu-space-2) var(--vu-space-4);
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-muted);
  }

  [part="footer"] span {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes palette-in {
    from {
      opacity: 0;
      transform: translateY(-6px) scale(0.98);
    }
  }

  @media (hover: none) {
    [part="footer"] {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation-name: palette-fade;
    }

    @keyframes palette-fade {
      from {
        opacity: 0;
      }
    }
  }
`;
