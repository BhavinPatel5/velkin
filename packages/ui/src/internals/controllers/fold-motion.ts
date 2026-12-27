import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../utils/motion.js";

const FOLD_ID = "vu-fold";

/**
 * Uncovers and folds panels whose content is only rendered while it shows (`uncover` keeps it
 * mounted, which long lists cannot afford). Mark the panel with `data-fold=${key}`, render it while
 * `open || fold.closing(key)`, and call `play` just before the change. The rest changes at once.
 */
export class FoldMotion implements ReactiveController {
  private _closing = new Set<string>();
  private _next: { key: string; open: boolean; height: number; opacity: string } | null = null;

  constructor(
    private readonly _host: ReactiveControllerHost & { readonly renderRoot: ParentNode },
  ) {
    _host.addController(this);
  }

  /** The panel is folded for everyone else, but still on its way out: render it `inert`. */
  closing(key: string): boolean {
    return this._closing.has(key);
  }

  play(key: string, open: boolean): void {
    if (prefersReducedMotion()) return;
    const panel = this._panel(key);
    this._next = {
      key,
      open,
      height: panel?.getBoundingClientRect().height ?? 0,
      opacity: panel ? getComputedStyle(panel).opacity || "1" : "0",
    };
    if (open) this._closing.delete(key);
    else this._closing.add(key);
  }

  hostUpdated(): void {
    const next = this._next;
    this._next = null;
    if (!next) return;
    const { key, open } = next;
    const panel = this._panel(key);
    if (typeof panel?.animate !== "function") {
      this._drop(key);
      return;
    }
    for (const a of panel.getAnimations?.() ?? []) if (a.id === FOLD_ID) a.cancel();
    /* Nothing below the screen has to move, and a very long panel would only flash past. */
    const tall = Math.min(panel.offsetHeight, panel.ownerDocument.defaultView!.innerHeight);
    const frame = (height: number, opacity: string): Keyframe => ({
      blockSize: `${height}px`,
      opacity,
      overflowY: "clip",
    });
    const duration = readMotionDurationMs(panel, open ? "normal" : "exit");
    const animation = panel.animate(
      [frame(Math.min(next.height, tall), next.opacity), open ? frame(tall, "1") : frame(0, "0")],
      {
        id: FOLD_ID,
        duration,
        easing: readMotionEasing(panel, open ? "enter" : "exit"),
        fill: open ? "none" : "forwards",
      },
    );
    if (open) return;
    bindAnimationFinish(animation, duration, () => {
      this._drop(key);
      /* The list may have given the element to another panel by now. */
      void this._host.updateComplete.then(() => animation.cancel());
    });
  }

  hostDisconnected(): void {
    this._next = null;
    for (const key of [...this._closing]) this._drop(key);
  }

  private _drop(key: string): void {
    if (this._closing.delete(key)) this._host.requestUpdate();
  }

  private _panel(key: string): HTMLElement | undefined {
    return [...(this._host.renderRoot?.querySelectorAll<HTMLElement>("[data-fold]") ?? [])].find(
      (el) => el.dataset["fold"] === key,
    );
  }
}
