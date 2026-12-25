import { css } from "lit";

export const dividerStyles = css`
  :host {
    /* flow-root keeps --divider-margin on the host (avoids hr margin collapse). */
    display: flow-root;
    box-sizing: border-box;
    border: 0;
    padding: 0;
    margin: var(--divider-margin);

    --divider-color: var(--vu-color-separator);
    --divider-thickness: var(--vu-border-width);
    --divider-margin: 0;
    /* --divider-length is intentionally not declared: unset, a vertical divider is block-size:auto
       and stretches to its flex / grid row. A percentage only resolves against a definite height
       (a stretched flex item never gets one), which collapsed the line to 0px. */
    /* Lines up with row / panel text: list rows relay --li-pad-x, panels use 14px. */
    --divider-inset: var(--li-pad-x, var(--vu-space-3-5));
  }

  :host([orientation="vertical"]) {
    display: inline-flex;
    align-self: stretch;
    block-size: var(--divider-length, auto);
    /* A one-line floor (1em) only for the unset case, so a lone divider never collapses to 0px;
       in a toolbar row it stretches to the row and never makes the row taller (32px did). An
       explicit --divider-length is honoured as is. */
    min-block-size: var(--divider-length, 1em);
    inline-size: auto;
  }

  [part="divider"] {
    box-sizing: border-box;
    border: 0;
    margin: 0;
    padding: 0;
    flex-shrink: 0;
    color: inherit;
  }

  /* Painted as a fill, not a border: browsers round borders under 1px up to 1px, but a half-pixel box
     paints one device pixel on a 2x screen (hairline). */
  :host(:not([orientation="vertical"])) [part="divider"] {
    inline-size: 100%;
    block-size: var(--divider-thickness);
    background: var(--divider-color);
  }

  /* The line fills the host by stretching (not block-size:100%, which is 0 whenever the host's
     own height is not definite). */
  :host([orientation="vertical"]) [part="divider"] {
    inline-size: var(--divider-thickness);
    align-self: stretch;
    block-size: auto;
    background: var(--divider-color);
  }

  /* Inset indents the line without overriding host block/inline margin. */
  :host([inset]:not([orientation="vertical"])) {
    padding-inline: var(--divider-inset);
  }

  :host([inset][orientation="vertical"]) {
    padding-block: var(--divider-inset);
  }

  /* Separators are a one-device-pixel hairline: the 1px line is divided by the pixel ratio
     on dense screens (1x keeps 1px, which is already one device pixel). */
  @media (min-resolution: 2dppx) {
    :host {
      --divider-thickness: calc(var(--vu-border-width) / 2);
    }
  }
  @media (min-resolution: 3dppx) {
    :host {
      --divider-thickness: calc(var(--vu-border-width) / 3);
    }
  }

  @media (prefers-contrast: more) {
    :host {
      --divider-color: var(--vu-color-foreground);
      --divider-thickness: var(--vu-border-width);
    }
  }

  @media (forced-colors: active) {
    :host {
      forced-color-adjust: none;
      --divider-color: CanvasText;
    }
  }
`;
