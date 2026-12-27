import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/**
 * Fades each top-level block in once when a streamed reply reaches it. The block that is being
 * written is drawn again with every chunk, so its fade is kept by position and goes on in the
 * new element.
 */
export class BlockFade {
  private _count = 0;
  /** Blocks that still fade: when they began, and the element that shows it. */
  private _fading = new Map<number, { start: number; el: Element }>();

  /** Call after each render; `streamed` when the text only grew. */
  update(root: Element, streamed: boolean): void {
    const blocks = root.children;
    const before = this._count;
    this._count = blocks.length;
    if (!streamed) this._fading.clear();
    if (!streamed || prefersReducedMotion()) return;
    if (blocks.length <= before && !this._fading.size) return;
    const now = performance.now();
    const duration = readMotionDurationMs(root, "normal");
    for (const [i, fade] of this._fading) {
      const el = blocks[i];
      if (!el || now - fade.start >= duration) this._fading.delete(i);
      else if (el !== fade.el) this._play(i, el, fade.start, now, duration);
    }
    for (let i = before; i < blocks.length; i++) this._play(i, blocks[i]!, now, now, duration);
  }

  private _play(i: number, el: Element, start: number, now: number, duration: number): void {
    this._fading.set(i, { start, el });
    el.animate?.([{ opacity: 0 }, { opacity: 1 }], {
      duration,
      delay: start - now,
      easing: readMotionEasing(el, "interactive"),
    });
  }
}
