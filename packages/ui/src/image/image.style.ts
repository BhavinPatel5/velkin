import { css } from "lit";

/*
 * Loading: the host shows a neutral surface until the image arrives, then the image sharpens from
 * a soft blur. Only the client marks an image as pending, so a server render always shows it. Empty (no src) and error (no fallback slotted) states show the same
 * surface with a muted image glyph, so a missing image is never an invisible box.
 * Consumer `background` on the host still wins (outer styles beat :host).
 */
export const imageStyles = css`
  :host {
    display: inline-block;
    box-sizing: border-box;
    max-inline-size: 100%;
    overflow: hidden;
    vertical-align: middle;
    /* Fill scale (same as vu-skeleton): surface-secondary equals the grouped page colour in
       light mode, so an empty / broken image vanished on the page; a translucent fill reads on
       the grey page, white cards and dark surfaces alike. */
    --image-placeholder-bg: var(--vu-color-fill-secondary);
    --image-placeholder-fg: var(--vu-color-muted);
  }

  :host(:not([loaded])) {
    background-color: var(--image-placeholder-bg);
  }

  img,
  [part="placeholder"],
  [part="fallback"] {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    max-inline-size: 100%;
  }

  img {
    object-fit: cover;
    object-position: center;
    /* Ends without a filter, so the image does not stay on a layer of its own. */
    transition:
      opacity var(--vu-duration-normal) var(--vu-ease-out-fluid),
      filter var(--vu-duration-slow) var(--vu-ease-out-cubic);
  }

  img.pending {
    opacity: 0;
    filter: blur(calc(var(--vu-blur-md) / 2));
    transition-duration: var(--vu-duration-fast);
  }

  :host([fit="contain"]) img {
    object-fit: contain;
  }

  :host([fit="fill"]) img {
    object-fit: fill;
  }

  :host([fit="none"]) img {
    object-fit: none;
  }

  :host([fit="scale-down"]) img {
    object-fit: scale-down;
  }

  [part="placeholder"],
  [part="fallback"] {
    display: grid;
    place-items: center;
    min-block-size: var(--vu-control-height-md);
    min-inline-size: var(--vu-control-height-md);
    color: var(--image-placeholder-fg);
    /* The glyph scales with the frame, so a large empty frame is not a speck. */
    container-type: size;
  }

  .glyph {
    font-size: clamp(var(--vu-font-size-xl), 22cqmin, var(--vu-space-12));
  }

  @media (prefers-reduced-motion: reduce) {
    img,
    img.pending {
      transition-duration: var(--vu-duration-instant);
    }
  }

  /* No translucent mid-fade frames; the placeholder surface is already opaque. */
  @media (prefers-reduced-transparency: reduce) {
    img {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    [part="placeholder"],
    [part="fallback"] {
      outline: var(--vu-border-width) solid var(--vu-color-foreground);
      outline-offset: calc(-1 * var(--vu-border-width));
    }
  }

  @media (forced-colors: active) {
    /* The reserved frame stays visible while the image loads. */
    :host(:not([loaded])) {
      outline: var(--vu-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--vu-border-width));
    }
    [part="placeholder"],
    [part="fallback"] {
      forced-color-adjust: none;
      background: Canvas;
      color: GrayText;
      outline: var(--vu-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--vu-border-width));
    }
  }
`;
