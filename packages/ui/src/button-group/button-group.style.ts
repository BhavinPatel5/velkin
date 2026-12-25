import { css } from "lit";

export const buttonGroupStyles = css`
  :host {
    display: inline-flex;
    box-sizing: border-box;
    max-inline-size: 100%;
    vertical-align: middle;
  }

  :host([orientation="vertical"]) {
    display: inline-flex;
    flex-direction: column;
  }

  [part="base"] {
    display: inline-flex;
    align-items: stretch;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  :host([orientation="vertical"]) [part="base"] {
    flex-direction: column;
  }
  /* Ghost members have no shared chrome and keep their full corners, so space them apart
     instead of letting neighbouring hover / pressed fills collide. */
  :host([variant="ghost"]) [part="base"] {
    gap: var(--vu-space-1);
  }
  /* In a narrow row, separate members wrap; joined members shrink and cut their labels. */
  :host([variant="ghost"][orientation="horizontal"]) [part="base"] {
    flex-wrap: wrap;
  }

  ::slotted([attached]) {
    align-self: stretch;
  }
  :host(:not([variant="ghost"])[orientation="horizontal"])
    ::slotted([attached]:not([icononly], [data-icononly])) {
    min-inline-size: 0;
  }

  :host([variant="outline"][orientation="horizontal"]) ::slotted([attached="middle"]),
  :host([variant="outline"][orientation="horizontal"]) ::slotted([attached="last"]) {
    margin-inline-start: calc(-1 * var(--vu-border-width));
  }
  :host([variant="outline"][orientation="vertical"]) ::slotted([attached="middle"]),
  :host([variant="outline"][orientation="vertical"]) ::slotted([attached="last"]) {
    margin-block-start: calc(-1 * var(--vu-border-width));
  }

  ::slotted([attached]) {
    position: relative;
  }

  /* Local stacking inside the cluster: pressed sits above idle neighbours; focus / hover clear
     pressed so the ring isn't clipped. */
  ::slotted([pressed]) {
    z-index: var(--vu-z-raised);
  }
  ::slotted([attached]:focus-within),
  ::slotted([attached]:hover) {
    z-index: calc(var(--vu-z-raised) + 1);
  }

  /* Disabled stays off pointer-events (rule 20): members receive "disabled" and style
     themselves, and tooltips on members keep working. */
  :host([disabled]) {
    cursor: not-allowed;
  }

  @media (prefers-contrast: more) {
    :host([variant="outline"]) ::slotted([attached]) {
      outline: var(--vu-border-width-emphasis) solid transparent;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) ::slotted([attached]) {
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    ::slotted([attached]) {
      margin: 0 !important;
    }
  }
`;
