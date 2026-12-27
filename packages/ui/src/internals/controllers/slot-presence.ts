import type { ReactiveController, ReactiveControllerHost } from "lit";
import { hasAssignedContent } from "../utils/slot.js";

/**
 * Mirrors which slots have content onto the host as `data-vu-slots` ("default" for unnamed
 * children, plus each `slot` name), so styles can hide empty regions with `:host([data-vu-slots…])`.
 * `:has()` on `:host` only matches in some engines; this attribute works everywhere. The attribute
 * is only present once the element is connected, so server-rendered markup keeps its `:has()` rules.
 *
 * A `<slot>` child is a relay from an outer shell (`vu-ai-chat` → `vu-chat`): it counts only while it
 * has assigned or fallback content.
 */
export class SlotPresenceController implements ReactiveController {
  private observer: MutationObserver | null = null;
  constructor(private host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }
  hostConnected(): void {
    this.sync();
    /* Relay slots signal through slotchange; the host's own shadow slots do not reach this listener. */
    this.host.addEventListener("slotchange", this.sync);
    if (typeof MutationObserver === "undefined") return;
    this.observer = new MutationObserver(this.sync);
    this.observer.observe(this.host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["slot"],
    });
  }
  hostDisconnected(): void {
    this.host.removeEventListener("slotchange", this.sync);
    this.observer?.disconnect();
    this.observer = null;
  }
  private readonly sync = (): void => {
    const names = new Set<string>();
    for (const child of this.host.children) {
      if (child instanceof HTMLSlotElement && !hasAssignedContent(child, { flatten: true }))
        continue;
      names.add(child.getAttribute("slot") || "default");
    }
    for (const node of this.host.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) names.add("default");
    }
    const value = [...names].sort().join(" ");
    if (this.host.getAttribute("data-vu-slots") !== value)
      this.host.setAttribute("data-vu-slots", value);
  };
}
