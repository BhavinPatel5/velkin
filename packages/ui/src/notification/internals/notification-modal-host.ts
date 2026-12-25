import { adoptStyles, type LitElement } from "lit";
import { isComposedWithin } from "../../internals/utils/focus.js";
import { onModalLayerChange, topModalLayer } from "../../internals/utils/modal-layer.js";

/** Tokens the app can set on the notification or around it; the dialog is outside their reach. */
const INHERITED_TOKENS = [
  "--nt-item-width",
  "--nt-viewport-offset",
  "--nt-list-gap",
  "--nt-close-size",
  "--nt-close-icon-size",
  "--nt-stack-hover-gap",
  "--nt-stack-peek",
  "--nt-stack-scale-step",
  "--nt-motion-ms",
  "--nt-exit-ms",
  "--nt-stack-transition-ms",
];

/**
 * Keeps the toasts usable while a modal dialog is open. The browser makes everything outside the
 * dialog inert, the top layer included, so the panel and the live regions move into the dialog:
 * into a stand-in shadow host with the same styles, last in Tab order. The `vu-notification`
 * itself never moves (a framework may own it), nor does the anchor that gives the position.
 */
export class NotificationModalHost {
  private _standIn: HTMLElement | null = null;
  private _unsubscribe: (() => void) | null = null;

  constructor(
    private readonly host: LitElement,
    private readonly isOpen: () => boolean,
    /** After a move; hover and focus state of the list is gone by then. */
    private readonly onMove: () => void,
  ) {}

  /** Shadow root that holds the toasts right now. */
  get root(): ShadowRoot | null {
    return this._standIn?.shadowRoot ?? this.host.shadowRoot;
  }

  connect(): void {
    this._unsubscribe ??= onModalLayerChange(() => this._place());
    this._place();
  }

  /** Takes the toasts back, so that they survive with their owner and not with the dialog. */
  disconnect(): void {
    this._unsubscribe?.();
    this._unsubscribe = null;
    this._moveTo(null);
  }

  /** Copies what `:host(…)` rules and position variables read. Call after each host update. */
  sync(): void {
    const standIn = this._standIn;
    if (!standIn) return;
    for (const { name } of [...standIn.attributes]) {
      if (name !== "style" && !this.host.hasAttribute(name)) standIn.removeAttribute(name);
    }
    for (const { name, value } of this.host.attributes) {
      if (name !== "id" && name !== "style") standIn.setAttribute(name, value);
    }
    /* Not as an attribute: a content security policy can forbid that. */
    standIn.style.cssText = this.host.style.cssText;
    const style = getComputedStyle(this.host);
    standIn.dir = style.direction;
    for (const token of INHERITED_TOKENS) {
      const value = style.getPropertyValue(token);
      if (value) standIn.style.setProperty(token, value);
    }
  }

  private _place(): void {
    const dialog = topModalLayer();
    const inside = !!dialog && isComposedWithin(dialog, this.host);
    /* Inside the dialog already: nothing is inert there. */
    this._moveTo(inside ? null : dialog);
    if (inside) this._raise();
  }

  /** Puts a panel that was shown before the dialog above it. */
  private _raise(): void {
    const panel = this.root?.querySelector<HTMLElement>('[part="panel"]');
    if (!panel || !this.isOpen()) return;
    const restoreAnimations = holdCssAnimations(panel);
    panel.hidePopover?.();
    panel.showPopover?.();
    restoreAnimations();
    this.onMove();
  }

  private _moveTo(dialog: HTMLDialogElement | null): void {
    const base = this.host.shadowRoot?.querySelector('[part="base"]');
    const previous = this._standIn;
    if (!base || (previous?.parentNode ?? null) === dialog) return;

    const from = previous?.shadowRoot ?? base;
    const nodes = [...from.querySelectorAll<HTMLElement>('.live, [part="panel"]')];
    const panel = nodes.at(-1);
    const restoreAnimations = holdCssAnimations(panel);

    this._standIn = null;
    if (dialog) {
      const standIn = document.createElement("div");
      const root = standIn.attachShadow({ mode: "open" });
      adoptStyles(root, (this.host.constructor as typeof LitElement).elementStyles);
      this._standIn = standIn;
      this.sync();
      root.append(...nodes);
      dialog.append(standIn);
    } else {
      base.append(...nodes);
    }
    previous?.remove();

    /* Moving hides a popover without a `toggle` event; showing it again also puts it on top. */
    if (this.isOpen() && panel?.isConnected) panel.showPopover?.();
    restoreAnimations();
    this.onMove();
  }
}

/** A moved element restarts its CSS animations: put the countdown bars back where they were. */
function holdCssAnimations(panel: HTMLElement | undefined): () => void {
  const read = () =>
    (panel?.getAnimations?.({ subtree: true }) ?? []).flatMap((animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return target && "animationName" in animation ? [{ animation, target }] : [];
    });
  const held = new Map(read().map(({ animation, target }) => [target, animation.currentTime]));
  return () => {
    for (const { animation, target } of held.size ? read() : []) {
      const time = held.get(target);
      if (time != null) animation.currentTime = time;
    }
  };
}
