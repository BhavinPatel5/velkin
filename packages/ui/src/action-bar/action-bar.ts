import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { AnimationController } from "../internals/controllers/animation-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import {
  registerDismissible,
  unregisterDismissible,
} from "../internals/utils/dismissible-stack.js";
import { canUseRaf } from "../internals/utils/env.js";
import {
  getDeepActiveElement,
  isComposedWithin,
  releaseFocusWithin,
} from "../internals/utils/focus.js";
import { collectFocusableIn } from "../internals/utils/focus-trap.js";
import { msg, str } from "../internals/utils/localize.js";
import {
  isExpressiveMotion,
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { VuIcon } from "../icon/icon.js";
import { actionBarStyles } from "./action-bar.style.js";
import type {
  VuActionBarClearDetail,
  VuActionBarClearReason,
  VuActionBarPlacement,
} from "./action-bar.types.js";

export type {
  VuActionBarClearDetail,
  VuActionBarClearReason,
  VuActionBarPlacement,
} from "./action-bar.types.js";

/** Controls that use the arrow keys themselves. */
const ARROW_OWNERS =
  'input:not([type="checkbox"], [type="button"], [type="submit"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="combobox"]';

/**
 * @element vu-action-bar
 *
 * @summary An action bar component that shows how many items are selected and what to do with them.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/action-bar
 * @dependency vu-icon
 *
 * @slot - Actions for the selected items, usually small `vu-button`s.
 * @slot count - Replaces the "N selected" text, e.g. "3 files selected".
 *
 * @property {number} count - How many items are selected; the bar shows while it is above 0. Default: `0`.
 * @property {boolean} open - Shows the bar even with nothing selected. Default: `false`.
 * @property {VuActionBarPlacement} placement - `sticky` floats at the bottom of the scroll container, `fixed` at the bottom of the window, `inline` stays in the flow. Default: `"sticky"`.
 * @property {string} label - Accessible name of the toolbar; empty uses the locale catalog. Default: `""`.
 * @property {string} clearLabel - Accessible name of the clear button; empty uses the locale catalog. Default: `""`.
 *
 * @fires {CustomEvent<VuActionBarClearDetail>} vu-clear - The clear button, or Escape with focus in the bar, asked to clear. Clear your selection and set `count` to 0.
 *
 * @csspart base - The bar.
 * @csspart count - Selection summary.
 * @csspart actions - Actions.
 * @csspart clear - Clear button.
 *
 * @cssproperty --action-bar-offset - Distance of a floating bar from the edge.
 * @cssproperty --action-bar-gap - Gap between summary, actions and clear button.
 */
@customElement("vu-action-bar")
@localized()
@withComponentPresets
export class VuActionBar extends LitElement {
  static override styles = actionBarStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** How many items are selected; the bar shows while it is above 0. */
  @property({ type: Number }) count = 0;
  /** Shows the bar even with nothing selected. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Where the bar sits. */
  @property({ type: String, reflect: true }) placement: VuActionBarPlacement = "sticky";
  /** Accessible name of the toolbar; empty uses the locale catalog. */
  @property({ type: String }) label = "";
  /** Accessible name of the clear button; empty uses the locale catalog. */
  @property({ type: String }) clearLabel = "";

  /** Outlives `_visible` while the exit animation plays. */
  @state() private _present = false;

  @query('[part="base"]') private _base?: HTMLElement;

  private readonly _motion = new AnimationController(this);
  private readonly _roll = new RollingText(this);
  private _visible = false;
  /** Count on screen; an exiting bar keeps its last one instead of flashing "0 selected". */
  private _shownCount = 0;
  /** Count read out when the bar appeared; later changes are not repeated. */
  private _announced: number | null = null;
  private _transition: "" | "in" | "out" = "";
  private _exit: Animation | null = null;
  private _returnFocus: HTMLElement | null = null;
  private _syncRaf = 0;
  /** Roving tab stop: each control with the `tabindex` it came with. */
  private _items = new Map<HTMLElement, string | null>();
  private _current: HTMLElement | null = null;
  private _observer: MutationObserver | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver !== "undefined") {
      this._observer = new MutationObserver(this._scheduleSync);
      this._observer.observe(this, {
        childList: true,
        subtree: true,
        attributeFilter: ["disabled", "hidden"],
      });
    }
    if (this.hasUpdated) {
      this._syncEscape();
      this._scheduleSync();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
    unregisterDismissible(this);
    if (this._syncRaf) cancelAnimationFrame(this._syncRaf);
    this._syncRaf = 0;
    this._restoreTabStops();
    this._returnFocus = null;
    this._exit = null;
    this._present = this._visible;
  }

  override willUpdate(): void {
    const count = Number.isFinite(this.count) ? Math.max(0, Math.floor(this.count)) : 0;
    const visible = this.open || count > 0;
    if (visible) this._shownCount = count;
    if (visible === this._visible) return;
    this._visible = visible;
    this._transition = visible ? "in" : "out";
    /* A bar that is already there on load is page content, not news. */
    this._announced = visible && this.hasUpdated ? count : null;
    if (visible) {
      this._present = true;
      return;
    }
    if (this._base) releaseFocusWithin(this._base, this._returnFocus);
    this._returnFocus = null;
    this._present =
      this.isConnected && typeof this._base?.animate === "function" && readExitDurationMs(this) > 0;
  }

  override updated(): void {
    const transition = this._transition;
    this._transition = "";
    if (!transition) return;
    this._syncEscape();
    if (transition === "in") {
      const from = this._exit ? this._liveLook() : null;
      this._exit?.cancel();
      this._exit = null;
      if (this._announced !== null) this._playEnter(from);
      this._scheduleSync();
    } else if (this._present) {
      this._playExit();
    }
  }

  private _syncEscape(): void {
    if (!this._visible || !this.isConnected) {
      unregisterDismissible(this);
      return;
    }
    registerDismissible({
      host: this,
      onDismiss: () => this._requestClear("escape"),
      /* Only from inside the bar: elsewhere Escape belongs to the list or the page. */
      claims: (event) => event.composedPath().includes(this),
    });
  }

  /** How the bar looks right now, so that a turn halfway does not jump. */
  private _liveLook(): Keyframe {
    const { opacity, transform } = getComputedStyle(this._base!);
    return { opacity: opacity || "1", transform: transform || "none" };
  }

  private _travel(): string {
    return this.placement === "inline" ? "translateY(0)" : "translateY(var(--vu-space-3))";
  }

  private _playEnter(from: Keyframe | null): void {
    if (this.placement !== "inline" && isExpressiveMotion(this)) {
      /* From behind the edge it floats at. */
      const below = "translateY(calc(100% + var(--action-bar-offset)))";
      this._motion.animate(
        this._base,
        [
          from ?? { opacity: 0, transform: below },
          { opacity: 1, offset: 0.4 },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: readMotionDurationMs(this, "moment"),
          easing: readMotionEasing(this, "pop"),
          fill: "none",
        },
      );
      return;
    }
    this._motion.animate(
      this._base,
      [from ?? { opacity: 0, transform: this._travel() }, { opacity: 1, transform: "none" }],
      { easing: readMotionEasing(this, "enter"), fill: "none" },
    );
  }

  private _playExit(): void {
    this._exit = this._motion.animate(
      this._base,
      [this._liveLook(), { opacity: 0, transform: this._travel() }],
      {
        duration: readExitDurationMs(this),
        easing: readMotionEasing(this, "exit"),
        onFinish: () => {
          this._present = this._visible;
          void this.updateComplete.then(() => {
            this._exit?.cancel();
            this._exit = null;
          });
        },
      },
    );
  }

  private _requestClear(reason: VuActionBarClearReason): void {
    this.dispatchEvent(
      new CustomEvent<VuActionBarClearDetail>("vu-clear", {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /* Slotted buttons render a frame after they arrive, so their inner control exists by then. */
  private _scheduleSync = (): void => {
    if (this._syncRaf || !canUseRaf()) return;
    this._syncRaf = requestAnimationFrame(() => {
      this._syncRaf = 0;
      this._syncTabStops();
    });
  };

  private _holdsFocus(item: HTMLElement): boolean {
    return isComposedWithin(item, getDeepActiveElement());
  }

  /** Gives an item the `tabindex` it came with. */
  private _release(item: HTMLElement): void {
    const own = this._items.get(item) ?? null;
    if (own !== null) item.setAttribute("tabindex", own);
    /* Chrome drops the focus inside an element whose tabindex goes away: wait for focusout. */
    else if (!this._holdsFocus(item)) item.removeAttribute("tabindex");
  }

  private _restoreTabStops(): void {
    for (const item of this._items.keys()) this._release(item);
    this._items.clear();
  }

  /** One tab stop for the whole bar (toolbar pattern); arrow keys reach the rest. */
  private _syncTabStops(): void {
    const held = [...this._items].find(
      ([item, own]) => own === null && item.hasAttribute("tabindex") && this._holdsFocus(item),
    )?.[0];
    this._restoreTabStops();
    if (!this._visible || !this._base) return;
    /* The focused item still has our -1, which would hide it from the search. */
    if (held) held.tabIndex = 0;
    for (const control of collectFocusableIn(this._base)) {
      const item = this._itemOf(control);
      if (!item || this._items.has(item)) continue;
      this._items.set(item, item === held ? null : item.getAttribute("tabindex"));
    }
    if (held && this._items.has(held)) held.tabIndex = -1;
    else held?.removeAttribute("tabindex");
    const items = [...this._items.keys()];
    if (!this._current || !this._items.has(this._current)) this._current = items[0] ?? null;
    for (const item of items) if (item !== this._current) item.tabIndex = -1;
  }

  /** The element to focus for a control: the outermost `vu-*` host that wraps it, or itself. */
  private _itemOf(control: HTMLElement): HTMLElement | null {
    const own = this.getRootNode();
    let item = control;
    for (let node: Node | null = control; node && node !== this._base;) {
      /* Rows of an open menu are not toolbar controls. */
      if (node instanceof HTMLElement && node.hasAttribute("popover")) return null;
      node = (node as Element).assignedSlot ?? node.parentNode ?? null;
      if (node instanceof ShadowRoot) node = node.host;
    }
    for (;;) {
      const root = item.getRootNode();
      if (root === own || root === this.shadowRoot || !(root instanceof ShadowRoot)) return item;
      item = root.host as HTMLElement;
    }
  }

  private _moveTo(item: HTMLElement, focus: boolean): void {
    const previous = this._current;
    this._current = item;
    if (previous && previous !== item && this._items.has(previous)) previous.tabIndex = -1;
    this._release(item);
    if (focus) item.focus();
  }

  private _onFocusIn = (event: FocusEvent): void => {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && this._base && !isComposedWithin(this._base, from)) {
      this._returnFocus = from;
    }
    const path = event.composedPath();
    const item = [...this._items.keys()].find((el) => path.includes(el));
    if (item && item !== this._current) this._moveTo(item, false);
  };

  private _onFocusOut = (): void => {
    if (this._current && this._items.has(this._current)) this._release(this._current);
  };

  private _onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.composedPath()[0];
    if (target instanceof Element && target.matches(ARROW_OWNERS)) return;
    const { key } = event;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
    const items = [...this._items.keys()].filter((el) => !el.matches(":disabled, [disabled]"));
    const active = getDeepActiveElement();
    const index = items.findIndex((el) => isComposedWithin(el, active));
    if (index < 0) return;
    event.preventDefault();
    const last = items.length - 1;
    const forward = (key === "ArrowRight") !== resolveIsRtl(this);
    let next = key === "End" ? last : 0;
    if (key.startsWith("Arrow")) next = (index + (forward ? 1 : last)) % items.length;
    this._moveTo(items[next]!, true);
  };

  override render() {
    const summary = msg(str`${this._shownCount} selected`, {
      desc: "Selection summary count in the bulk action bar.",
    });
    /* A bar that comes up shows its count at once: one movement at a time. */
    const digits = this._roll.render(summary, this._shownCount, this._transition !== "in");
    return html`
      <div class="visually-hidden" role="status">
        ${
          this._announced !== null
            ? msg(str`${this._announced} selected, actions available`, {
                desc: "Announced when the bar with actions for the selected items appears.",
              })
            : ""
        }
      </div>
      <div
        part="base"
        role="toolbar"
        aria-label=${
          this.label.trim() ||
          msg("Actions for selected items", { desc: "Accessible name of the bulk action bar." })
        }
        ?hidden=${!this._present}
        ?inert=${!this._visible}
        @keydown=${this._onKeyDown}
        @focusin=${this._onFocusIn}
        @focusout=${this._onFocusOut}
      >
        <button
          type="button"
          part="clear"
          aria-label=${
            this.clearLabel.trim() ||
            msg("Clear selection", { desc: "Button label to clear all selected rows." })
          }
          @click=${() => this._requestClear("button")}
        >
          <vu-icon icon=${ICONS.close} aria-hidden="true"></vu-icon>
        </button>
        <span part="count"
          ><slot name="count"
            ><span ?data-rolling=${this._roll.active}>${digits}${summary}</span></slot
          ></span
        >
        <div part="actions"><slot @slotchange=${this._scheduleSync}></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-action-bar": VuActionBar;
  }
}
