import type { ReactiveController, ReactiveControllerHost } from "lit";
import { css } from "lit";
import { captureSwap } from "../utils/content-swap.js";

/** Styles for a `.label-swap` box while its text, one child element, changes. */
export const labelSwapStyles = css`
  /* Old and new text share their start, not their middle. */
  .label-swap > * {
    transform-origin: left;
  }
  :host(:dir(rtl)) .label-swap > * {
    transform-origin: right;
  }
  .label-swap > [data-swap-ghost] {
    justify-content: flex-start !important;
  }
  /* The text is only short of room until the width arrives: no ellipsis meanwhile. */
  .label-swap:has(> [data-swap-ghost]) * {
    text-overflow: clip !important;
    white-space: nowrap;
  }
`;

/** Layout for a `.label-swap` box that has none of its own. */
export const labelSwapBox = css`
  .label-swap {
    position: relative;
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: bottom;
  }
  .label-swap > :first-child {
    min-inline-size: 0;
  }
`;

/**
 * `captureSwap` for a status text and the width of its box. A text that comes while the one before
 * is still moving in changes at once, so a fast run of labels stays readable.
 */
export function captureLabelSwap(box: HTMLElement | null | undefined): (() => void) | null {
  if (!box) return null;
  const moving = box.firstElementChild?.getAnimations?.().some((a) => a.playState === "running");
  return moving ? null : captureSwap(box, { width: true });
}

/**
 * Texts of a trigger that change in place after a choice from its menu. Call `capture()` before
 * the choice is applied; a change without it (hotkey, a value from the app) shows at once.
 */
export class LabelSwap implements ReactiveController {
  /** On during the render that follows a choice: pass it to `animated` of an icon beside the text. */
  active = false;
  private _plays: (() => void)[] = [];

  constructor(private readonly host: ReactiveControllerHost & { readonly renderRoot: ParentNode }) {
    host.addController(this);
  }

  capture(): void {
    this.active = true;
    const boxes = this.host.renderRoot.querySelectorAll<HTMLElement>(".label-swap");
    this._plays = [...boxes].map((box) => {
      const text = () => box.firstElementChild?.textContent;
      const before = text();
      const play = captureSwap(box, { width: true });
      return () => {
        if (box.isConnected && text() !== before) play();
      };
    });
  }

  hostUpdated(): void {
    this.active = false;
    for (const play of this._plays.splice(0)) play();
  }
}
