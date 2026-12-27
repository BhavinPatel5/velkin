import { css } from "lit";
import {
  surfaceToneChildRelay,
  surfaceToneInteractionHost,
} from "../internals/styles/surface-tone-interaction.css.js";
import {
  glassSurfaceHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";

export const cardStyles = css`
  ${surfaceToneInteractionHost}
  ${surfaceToneChildRelay}
  ${glassSurfaceHost}
  ${glassReducedTransparency}

  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);

    /* Translucent system fill, so a soft card still reads on the grey page. */
    --card-soft-bg: var(--vu-color-fill-secondary);
    --card-soft-fg: var(--vu-color-foreground);
    --card-edge: var(--vu-color-border);
    --card-surface-bg: var(--vu-color-surface);
    --card-surface-fg: var(--vu-color-surface-foreground);
    --host-surface-bg: var(--card-surface-bg);

    --card-pad: var(--vu-space-3-5);
    --card-gap: var(--vu-space-2);

    --card-media-size: 33%;

    --card-radius: var(--vu-radius-surface);

    --card-shadow: var(--vu-shadow-surface);
    /* One elevation step up on hover (shadow-1 → shadow-2), so the lift is not a jitter. */
    --card-shadow-hover: var(--vu-shadow-2);
    /* Hover tone for the soft surface: a currentColor wash drawn as an inset shadow, so it
       follows the surface (darkens light, lightens dark) and transitions with box-shadow. */
    --card-hover-wash: inset 0 0 0 100vmax var(--vu-color-hover-tint);
    --card-divider: var(--vu-color-separator);
  }

  :host([size="sm"]) {
    --card-pad: var(--vu-space-2-5);
    --card-gap: var(--vu-space-1-5);
  }
  :host([size="md"]) {
    --card-pad: var(--vu-space-3-5);
    --card-gap: var(--vu-space-2);
  }
  :host([size="lg"]) {
    --card-pad: var(--vu-space-5);
    --card-gap: var(--vu-space-3);
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;

    flex: 1 1 auto;
    inline-size: 100%;
    min-block-size: 100%;
    background: color-mix(
      in oklab,
      var(--card-surface-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--card-surface-fg);

    border: var(--vu-border-width) solid transparent;
    border-radius: var(--card-radius);
    /* Clip media/content — not base — so the focus ring is not cropped. */
    overflow: visible;
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
    /* Tone / edge / elevation at normal (rule 29); the press nudge stays fast. */
    transition:
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      transform var(--vu-duration-fast) var(--vu-ease-out-cubic),
      scale var(--vu-duration-press) var(--vu-ease-out-fluid);
  }
  :host([orientation="horizontal"]) [part="base"] {
    flex-direction: row;
  }

  [part="content"] {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-inline-size: 0;
    box-sizing: border-box;
    padding: var(--card-pad);
    gap: var(--card-gap);
    overflow: hidden;
    border-end-start-radius: var(--card-radius);
    border-end-end-radius: var(--card-radius);
  }
  :host([orientation="horizontal"]) [part="content"] {
    border-end-start-radius: 0;
    border-start-end-radius: var(--card-radius);
    border-end-end-radius: var(--card-radius);
  }
  :host:not(:has([slot="media"])) [part="content"] {
    border-radius: var(--card-radius);
  }
  :host([data-vu-slots]:not([data-vu-slots~="media"])) [part="content"] {
    border-radius: var(--card-radius);
  }
  [part="content"][hidden] {
    display: none;
  }
  :host:not(:has([slot="header"])):not(:has([slot="footer"])):not(:has(> :not([slot])))
    [part="content"] {
    display: none;
  }
  :host(
      [data-vu-slots]:not([data-vu-slots~="header"]):not([data-vu-slots~="footer"]):not(
          [data-vu-slots~="default"]
        )
    )
    [part="content"] {
    display: none;
  }

  :host([variant="elevated"]) [part="base"] {
    /* Card = border + shadow on same-color page/card fills */
    border-color: var(--card-edge);
    box-shadow: var(--card-shadow);
  }
  :host([variant="soft"]) [part="base"] {
    background: color-mix(in oklab, var(--card-soft-bg) var(--vu-surface-fill, 100%), transparent);
    color: var(--card-soft-fg);
  }
  :host([variant="ghost"]) [part="base"] {
    background: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  [part="media"] {
    display: block;
    position: relative;
    inline-size: 100%;
    overflow: hidden;
    border-start-start-radius: var(--card-radius);
    border-start-end-radius: var(--card-radius);
  }
  :host([orientation="horizontal"]) [part="media"] {
    flex: 0 0 auto;
    inline-size: var(--card-media-size, 33%);
    align-self: stretch;
    border-start-end-radius: 0;
    border-end-start-radius: var(--card-radius);
  }
  :host:not(:has([slot="header"])):not(:has([slot="footer"])):not(:has(> :not([slot])))
    [part="media"] {
    border-radius: var(--card-radius);
  }
  :host(
      [data-vu-slots]:not([data-vu-slots~="header"]):not([data-vu-slots~="footer"]):not(
          [data-vu-slots~="default"]
        )
    )
    [part="media"] {
    border-radius: var(--card-radius);
  }
  [part="media"][hidden] {
    display: none;
  }
  :host:not(:has([slot="media"])) [part="media"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="media"])) [part="media"] {
    display: none;
  }

  [part="media"] ::slotted(img),
  [part="media"] ::slotted(video),
  [part="media"] ::slotted(picture),
  [part="media"] ::slotted(svg) {
    display: block;
    inline-size: 100%;
    block-size: auto;
    object-fit: cover;
  }
  :host([orientation="horizontal"]) [part="media"] ::slotted(img),
  :host([orientation="horizontal"]) [part="media"] ::slotted(video),
  :host([orientation="horizontal"]) [part="media"] ::slotted(picture),
  :host([orientation="horizontal"]) [part="media"] ::slotted(svg) {
    block-size: 100%;
  }

  [part="media-actions"] {
    position: absolute;
    inset-block-start: var(--card-pad);
    inset-inline-end: var(--card-pad);
    display: flex;
    align-items: center;
    gap: var(--card-gap);
    z-index: 1;
  }
  [part="media-actions"][hidden] {
    display: none;
  }
  :host:not(:has([slot="media-actions"])) [part="media-actions"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="media-actions"])) [part="media-actions"] {
    display: none;
  }

  [part="header"] {
    display: flex;
    flex-flow: row wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--card-gap);
    box-sizing: border-box;
    padding: var(--card-pad-header, 0);
  }
  [part="header"][hidden] {
    display: none;
  }
  :host:not(:has([slot="header"])) [part="header"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="header"])) [part="header"] {
    display: none;
  }
  [part="body"] {
    display: block;
    flex: 1 1 auto;
    box-sizing: border-box;
    padding: var(--card-pad-body, 0);
  }
  [part="body"][hidden] {
    display: none;
  }
  :host:not(:has(> :not([slot]))) [part="body"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="default"])) [part="body"] {
    display: none;
  }
  [part="footer"] {
    display: flex;
    flex-flow: row wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--card-gap);
    box-sizing: border-box;
    margin-block-start: auto;
    padding: var(--card-pad-footer, 0);
  }
  [part="footer"][hidden] {
    display: none;
  }
  :host:not(:has([slot="footer"])) [part="footer"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="footer"])) [part="footer"] {
    display: none;
  }

  :host([flush]) {
    --card-pad: 0;
  }

  [part="section-divider"][hidden] {
    display: none !important;
  }

  /* The hairline is a section of its own: the content gap applies on both sides and the margin
     adds half a gap, so footer actions sit 12px clear of the line and the header keeps its gap
     to the body. */
  [part="section-divider"] {
    --divider-color: var(--card-divider);
    --divider-margin: calc(var(--card-gap) / 2) 0;
  }

  :host([selected]) [part="base"] {
    border-color: transparent;
    box-shadow:
      0 0 0 var(--vu-border-width-emphasis) var(--vu-color-accent),
      0 0 0 calc(var(--vu-border-width-emphasis) + var(--vu-border-width))
        color-mix(in oklab, var(--vu-color-accent) 35%, transparent);
  }

  :host([interactive]) [part="base"] {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }
  :host([interactive]:not([disabled])) [part="base"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring), var(--card-shadow, 0 0 #0000);
  }
  :host([interactive][selected]:not([disabled])) [part="base"]:focus-visible {
    box-shadow:
      var(--vu-focus-ring),
      0 0 0 var(--vu-border-width-emphasis) var(--vu-color-accent),
      0 0 0 calc(var(--vu-border-width-emphasis) + var(--vu-border-width))
        color-mix(in oklab, var(--vu-color-accent) 35%, transparent),
      var(--card-shadow, 0 0 #0000);
  }
  @media (hover: hover) {
    :host([interactive][variant="elevated"]:not([disabled]):not([selected])) [part="base"]:hover {
      box-shadow: var(--card-shadow-hover);
      transform: translateY(-1px);
    }
    :host([interactive][variant="soft"]:not([disabled]):not([selected])) [part="base"]:hover {
      box-shadow: var(--card-hover-wash);
    }
    :host([interactive][variant="ghost"]:not([disabled]):not([selected])) [part="base"]:hover {
      background: var(--surface-tone-hover);
    }

    :host([interactive][selected]:not([disabled])) [part="base"]:hover {
      box-shadow:
        0 0 0 var(--vu-border-width-emphasis) var(--vu-color-accent),
        0 0 0 calc(var(--vu-border-width-emphasis) + var(--vu-border-width))
          color-mix(in oklab, var(--vu-color-accent) 35%, transparent),
        var(--card-hover-wash);
    }
  }

  /* Press nudges down. The selector repeats the hover rule's weight (variant / selected) so a
     pressed card does not keep the hover lift. */
  :host(
      [interactive]:not([disabled]):is([variant], :not([variant])):is([selected], :not([selected]))
    )
    [part="base"]:active:active {
    transform: translateY(1px);
  }
  /* A card is large, so it gives way less than a button; pressing a button inside it does not
     press the card. */
  :host([interactive]:not([disabled])) [part="base"]:active:not([data-press-inside]) {
    scale: 0.985;
  }

  /* The picture leans in slowly under the pointer; the media part clips it at the corners. */
  :host([interactive]) slot[name="media"]::slotted(:is(img, picture, video, svg, vu-image)) {
    transition: scale var(--vu-duration-slow) var(--vu-ease-out-cubic);
  }
  @media (hover: hover) {
    :host([interactive]:not([disabled]))
      [part="base"]:hover
      slot[name="media"]::slotted(:is(img, picture, video, svg, vu-image)) {
      scale: 1.04;
      transition-duration: calc(var(--vu-duration-slow) * 2);
    }
  }

  :host([interactive][disabled]) [part="base"] {
    cursor: var(--vu-cursor-disabled);
    opacity: var(--vu-opacity-disabled-control);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="base"] {
      transition: none;
    }
    :host([interactive]) [part="base"]:hover,
    :host([interactive]) [part="base"]:active {
      transform: none;
    }
    :host([interactive]:not([disabled])) [part="base"]:active:not([data-press-inside]) {
      scale: none;
    }
    :host([interactive]:not([disabled]))
      [part="base"]:is(:hover, :not(:hover))
      slot[name="media"]::slotted(:is(img, picture, video, svg, vu-image)) {
      scale: none;
      transition: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([interactive][disabled]) [part="base"] {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (prefers-contrast: more) {
    :host([interactive]:not([disabled])) [part="base"]:focus-visible {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
    :host([selected]) [part="base"] {
      box-shadow: 0 0 0 calc(var(--vu-border-width-emphasis) * 2) var(--vu-color-accent);
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      border: var(--vu-border-width-emphasis, 2px) solid CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
      backdrop-filter: none;
    }
    :host([interactive]:not([disabled])) [part="base"]:focus-visible {
      outline: var(--vu-border-width-emphasis, 2px) solid CanvasText;
      outline-offset: var(--vu-space-half, 2px);
      box-shadow: none;
    }
    :host([interactive][disabled]) [part="base"] {
      color: GrayText;
      border-color: GrayText;
    }

    :host([selected]) [part="base"] {
      border-color: Highlight;
      box-shadow: inset 0 0 0 var(--vu-border-width-emphasis, 2px) Highlight;
      forced-color-adjust: none;
    }
  }
`;
