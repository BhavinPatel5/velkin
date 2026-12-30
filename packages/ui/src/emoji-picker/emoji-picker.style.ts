import { css, unsafeCSS } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import {
  forcedColorsFocusRing,
  forcedColorsSelected,
} from "../internals/styles/forced-colors.css.js";
import { EMOJI_FONT } from "./internals/emoji-model.js";

export const emojiPickerStyles = css`
  ${controlSizeMetricsTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-foreground);
    --emoji-picker-height: 23rem;
    --emoji-picker-glyph: 1.5rem;
    --emoji-picker-pad: var(--vu-space-2);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --emoji-picker-height: 20rem;
    --emoji-picker-glyph: 1.25rem;
  }
  :host([size="lg"]) {
    --emoji-picker-height: 27rem;
    --emoji-picker-glyph: 1.875rem;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-1-5);
    box-sizing: border-box;
    /* The cells, the padding on both sides and room for a thin scrollbar. */
    inline-size: calc(var(--_cell) * var(--_columns) + var(--emoji-picker-pad) * 2 + 0.75rem);
    max-inline-size: 100%;
    block-size: var(--emoji-picker-height);
    padding: var(--emoji-picker-pad);
  }

  :host([variant="outline"]) [part="base"] {
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
  }

  /* Category buttons */
  [part="nav"] {
    position: relative;
    display: flex;
    flex-shrink: 0;
  }

  [part="category"] {
    position: relative;
    flex: 1 1 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 0;
    block-size: var(--vu-control-height-sm);
    padding: 0;
    border: none;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    font-size: var(--vu-font-size-lg);
    cursor: pointer;
    transition:
      color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    -webkit-tap-highlight-color: transparent;
  }
  [part="category"] vu-icon {
    display: block;
    inline-size: 1em;
    block-size: 1em;
  }
  [part="category"][aria-current="true"] {
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
    transition-property: color;
  }
  /* On its way to the clicked category. */
  .category-glide {
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-fill-secondary);
  }
  [part="nav"].gliding [part="category"] {
    background: transparent;
  }
  @media (hover: hover) {
    [part="category"]:hover:not([aria-current="true"]) {
      background: var(--vu-color-hover-tint);
      color: var(--vu-color-foreground);
    }
  }
  [part="category"]:active,
  .tone:active {
    background: var(--vu-color-active-tint);
  }

  /* Emoji list */
  [part="list"] {
    position: relative;
    flex: 1 1 auto;
    min-block-size: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-gutter: stable;
    border-radius: var(--vu-radius-sm);
  }

  [part="grid"] {
    position: relative;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .row {
    position: absolute;
    inset-inline: 0;
    display: grid;
    grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
    align-items: center;
  }

  [part="heading"] {
    grid-column: 1 / -1;
    padding-inline: var(--vu-space-1);
    overflow: hidden;
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-sm);
    font-weight: var(--vu-font-weight-medium);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part="emoji"] {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 100%;
    border-radius: var(--vu-radius-md);
    font-family: ${unsafeCSS(EMOJI_FONT)};
    font-size: var(--emoji-picker-glyph);
    line-height: 1;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .glyph {
    display: block;
    transition: scale var(--vu-duration-fast) var(--vu-ease-pop);
  }
  @media (hover: hover) {
    [part="emoji"]:hover {
      background: var(--vu-color-default);
    }
    [part="emoji"]:hover .glyph {
      scale: 1.2;
    }
  }
  [part="emoji"].active {
    background: var(--vu-color-fill-secondary);
  }
  [part="emoji"]:active {
    background: var(--vu-color-active-tint);
  }
  [part="grid"]:focus-visible [part="emoji"].active {
    box-shadow: var(--vu-focus-ring-inset);
  }

  vu-empty-state {
    block-size: 100%;
  }

  .retry {
    margin: 0;
    min-block-size: var(--vu-control-height-sm);
    padding-inline: var(--vu-space-3);
    border: none;
    border-radius: var(--vu-control-radius-sm);
    background: var(--vu-color-fill-secondary);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  /* Preview and skin tone */
  [part="footer"] {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    min-block-size: 2.75rem;
    padding-block-start: var(--vu-space-1-5);
    border-block-start: var(--vu-border-width) solid var(--vu-color-border);
  }

  [part="preview"] {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--vu-space-2);
    min-inline-size: 0;
    padding-inline-start: var(--vu-space-1);
  }
  .preview-glyph {
    font-family: ${unsafeCSS(EMOJI_FONT)};
    font-size: 1.75rem;
    line-height: 1;
  }
  .preview-label {
    overflow: hidden;
    font-size: var(--vu-font-size-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .preview-label::first-letter {
    text-transform: uppercase;
  }
  .preview-label.empty {
    color: var(--vu-color-muted);
  }

  [part="skin-tones"] {
    display: flex;
    flex-shrink: 0;
  }
  .tone {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    inline-size: 2rem;
    block-size: 2rem;
    padding: 0;
    border: none;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: inherit;
    font-family: ${unsafeCSS(EMOJI_FONT)};
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .tone[aria-checked="true"] {
    background: var(--vu-color-fill-secondary);
  }
  @media (hover: hover) {
    .tone:hover:not([aria-checked="true"]) {
      background: var(--vu-color-hover-tint);
    }
  }

  :is([part="category"], .tone, .retry):focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  ${forcedColorsSelected(
    ':is([part="emoji"].active, [part="category"][aria-current="true"], .tone[aria-checked="true"])',
  )}
  /* vu-icon paints itself in the text colour, so it needs the pair's colour too. */
  @media (forced-colors: active) {
    [part="category"][aria-current="true"] vu-icon {
      color: HighlightText;
    }
  }

  ${forcedColorsFocusRing(
    ':is([part="category"]:focus-visible, .tone:focus-visible, .retry:focus-visible, [part="grid"]:focus-visible [part="emoji"].active)',
    "calc(-1 * var(--vu-border-width-emphasis))",
  )}

  @media (prefers-reduced-motion: reduce) {
    [part="category"],
    .glyph {
      transition-duration: var(--vu-duration-instant);
    }
    [part="emoji"]:hover .glyph {
      scale: none;
    }
  }
`;
