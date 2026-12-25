import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isServer } from "../utils/env.js";

/**
 * Tells `render()` when the host's light DOM may be read. The server has no light DOM, and hydration
 * never rewrites attributes that differ from the server's, so the hydrating render must repeat the
 * server's answer: `ready` stays false until then, and one more render follows with the real content.
 */
export class LightDomReadyController implements ReactiveController {
  #ready: boolean;

  constructor(private readonly host: ReactiveControllerHost & HTMLElement) {
    /* A shadow root this early is declarative: the element was server-rendered. */
    this.#ready = !isServer && !host.shadowRoot;
    host.addController(this);
  }

  /** False on the server and in the hydrating render; true from then on. */
  get ready(): boolean {
    return this.#ready;
  }

  hostUpdated(): void {
    if (this.#ready) return;
    this.#ready = true;
    /* After the update settles, so Lit does not flag a change inside an update. */
    void this.host.updateComplete.then(() => this.host.requestUpdate());
  }
}
