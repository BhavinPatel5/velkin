import type { ReactiveController, ReactiveControllerHost } from "lit";
import { prefersReducedMotion } from "../utils/motion.js";

/**
 * Plays an entrance once, when the host is first seen: before the first paint, or as its edge
 * scrolls in. Nothing is hidden while it waits, so print, a page without scripts and a silent
 * observer show everything. Content that people have already seen never plays (server-rendered in
 * view, or in view all at once after a jump).
 */
export class ArriveOnce implements ReactiveController {
  #done = false;
  #ready = false;
  #observer: IntersectionObserver | null = null;
  readonly #serverRendered: boolean;

  constructor(
    private readonly host: ReactiveControllerHost & HTMLElement,
    private readonly play: () => void,
  ) {
    /* A shadow root this early is declarative: the element was server-rendered. */
    this.#serverRendered = !!host.shadowRoot;
    host.addController(this);
  }

  /** The entrance has played, or never will. */
  get done(): boolean {
    return this.#done;
  }

  /** Call when the content is rendered; later calls do nothing. */
  ready(): void {
    this.#ready = true;
    if (this.#done || this.#observer || !this.host.isConnected) return;
    if (prefersReducedMotion()) {
      this.#done = true;
      return;
    }
    const box = this.host.getBoundingClientRect();
    if (box.height > 0 && box.bottom > 0 && box.top < window.innerHeight) {
      this.#done = true;
      if (!this.#serverRendered) this.play();
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      this.#done = true;
      return;
    }
    this.#observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry?.isIntersecting) return;
      this.#done = true;
      this.#stop();
      const seen = entry.intersectionRect.height;
      const onlyEdge = Math.min(window.innerHeight / 4, entry.boundingClientRect.height / 2);
      if (seen <= onlyEdge) this.play();
    });
    this.#observer.observe(this.host);
  }

  hostConnected(): void {
    if (this.#ready) this.ready();
  }

  hostDisconnected(): void {
    this.#stop();
  }

  #stop(): void {
    this.#observer?.disconnect();
    this.#observer = null;
  }
}
