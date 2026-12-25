import { LitElement, html, nothing, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  devTag,
  devWarnInvalidPropValue,
  devWarnOnceForHost,
} from "../internals/utils/dev-warn.js";
import { VuAccordionItem } from "../accordion-item/accordion-item.js";
import type { VuAccordionItemBeforeOpenChangeDetail } from "../accordion-item/accordion-item.types.js";
import { accordionStyles } from "./accordion.style.js";
import type { VuAccordionSize, VuAccordionVariant } from "./accordion.types.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuAccordionSize, VuAccordionVariant } from "./accordion.types.js";

const ACCORDION_VARIANTS: readonly VuAccordionVariant[] = ["solid", "light", "split"];
import type {
  VuAccordionItemOpenChangeDetail,
  VuAccordionItemOpenChangeSource,
} from "../accordion-item/accordion-item.types.js";
export type {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemOpenChangeDetail,
  VuAccordionItemOpenChangeSource,
};

/**
 * @element vu-accordion
 *
 * @summary An accordion component for expandable sections with keyboard navigation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/accordion
 * @dependency vu-accordion-item
 *
 * @slot - One or more direct `<vu-accordion-item>` children.
 *
 * @property {boolean} multiple - When false, at most one item may be open at a time (extra open items are closed, keeping the first). Default: `true`.
 * @property {boolean} collapsible - With `multiple={false}`, allows closing the last open panel. Default: `true`.
 * @property {VuAccordionVariant} variant - Visual variant of the container (`solid` \| `light` \| `split`). Default: `"solid"`.
 * @property {VuAccordionSize} size - Header/body density (`sm` \| `md` \| `lg`). Default: `"md"`.
 * @property {boolean} disabled - Disables interaction for all direct items. Default: `false`.
 * @property {boolean} flush - Removes the dividing line between items in the `light` and `solid` variants. Default: `false`.
 * @method expandAll Opens all items; in single mode opens only the first.
 * @method collapseAll Closes all items (respects `collapsible` in single mode).
 * @method openItem Opens an item by index; returns whether the operation succeeded.
 * @method closeItem Closes an item by index; returns whether the operation succeeded.
 * @method toggleItem Toggles an item by index; returns whether the operation succeeded.
 * @method focusItem Moves focus to an item header by index.
 *
 * @fires {CustomEvent<VuAccordionItemOpenChangeDetail>} vu-open-change - Bubbles from items when their open state changes. Items the group opens or closes (single-mode siblings, the methods above) emit it with `source: "group"`.
 * @fires {CustomEvent<VuAccordionItemBeforeOpenChangeDetail>} vu-before-open-change - Cancelable; bubbles from items before a user toggle. The accordion cancels closing the last open item when `multiple` and `collapsible` are both false.
 *
 * @csspart group - Wrapper that contains all slotted accordion items.
 */
@customElement("vu-accordion")
@withComponentPresets
export class VuAccordion extends LitElement {
  static override styles = accordionStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-accordion-item": VuAccordionItem,
  };

  /** When false, at most one item may stay open. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  multiple = true;

  /** With `multiple={false}`, allows closing the last open panel. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  collapsible = true;

  /** Visual variant applied to the container. */
  @property({ type: String, reflect: true })
  variant: VuAccordionVariant = "solid";

  /** Header/body density scale. */
  @property({ type: String, reflect: true })
  size: VuAccordionSize = "md";

  /** Disables interaction for all direct items. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Removes the dividing line between items; ignored by the `split` variant which has no shared border. */
  @property({ type: Boolean, reflect: true })
  flush = false;

  private _itemsCache: VuAccordionItem[] | null = null;
  private _ownedAttrs: WeakMap<VuAccordionItem, Set<string>> = new WeakMap();

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("vu-open-change", this.handleItemToggle, { capture: true });
    this.addEventListener("vu-before-open-change", this.handleBeforeItemToggle, { capture: true });
    this.addEventListener("keydown", this.handleKeydown, { capture: true });
    queueMicrotask(() => this._syncItems());
  }

  /** Normalize a removed or unknown `variant` to `solid` (dev warning on invalid input). */
  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("variant") && !ACCORDION_VARIANTS.includes(this.variant)) {
      devWarnInvalidPropValue(this, "variant", this.variant, ACCORDION_VARIANTS, "solid");
      this.variant = "solid";
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("disabled")) this._syncItems();
    else if (changed.has("multiple")) this._enforceSingle();
  }

  override firstUpdated(): void {
    if (this.querySelectorAll(":scope > vu-accordion-item").length === 0) {
      devWarnOnceForHost(
        this,
        "missing-items",
        `${devTag(this)} has no direct \`<vu-accordion-item>\` children in the default slot.`,
      );
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener("vu-open-change", this.handleItemToggle, { capture: true });
    this.removeEventListener("vu-before-open-change", this.handleBeforeItemToggle, {
      capture: true,
    });
    this.removeEventListener("keydown", this.handleKeydown, { capture: true });
    super.disconnectedCallback();
  }

  /** Opens all items; in single mode opens only the first. */
  expandAll(): void {
    if (this.disabled) return;
    const items = this.items;
    if (items.length === 0) return;
    if (!this.multiple) {
      items.forEach((item, index) => {
        if (index !== 0) item._applyGroupOpen(false);
      });
      items[0]._applyGroupOpen(true);
      return;
    }
    items.forEach((item) => {
      item._applyGroupOpen(true);
    });
  }

  /** Closes all items (respects `collapsible` in single mode). */
  collapseAll(): void {
    if (this.disabled) return;
    if (!this.multiple && !this.collapsible && this.items.some((i) => i.open)) return;
    this.items.forEach((item) => {
      item._applyGroupOpen(false);
    });
  }

  openItem(index: number): boolean {
    if (this.disabled) return false;
    const items = this.items;
    const target = items[index];
    if (!target || target.disabled) return false;
    if (!this.multiple) {
      for (const item of items) if (item !== target) item._applyGroupOpen(false);
    }
    target._applyGroupOpen(true);
    return true;
  }

  closeItem(index: number): boolean {
    if (this.disabled) return false;
    const target = this.items[index];
    if (!target || target.disabled) return false;
    if (!this.multiple && !this.collapsible) {
      const items = this.items;
      let othersOpen = false;
      for (const item of items) {
        if (item !== target && item.open) {
          othersOpen = true;
          break;
        }
      }
      if (!othersOpen && target.open) return false;
    }
    target._applyGroupOpen(false);
    return true;
  }

  toggleItem(index: number): boolean {
    if (this.disabled) return false;
    const target = this.items[index];
    if (!target || target.disabled) return false;
    return target.open ? this.closeItem(index) : this.openItem(index);
  }

  focusItem(index: number): boolean {
    if (this.disabled) return false;
    const target = this.items[index];
    if (!target || target.disabled) return false;
    const header = target.shadowRoot?.querySelector<HTMLElement>('[part="header"]');
    if (!header) return false;
    header.focus();
    return true;
  }

  /** Vetoes closing the last open item when `multiple` and `collapsible` are both false. */
  private handleBeforeItemToggle(e: Event): void {
    const target = e.target;
    if (!(target instanceof VuAccordionItem)) return;
    const items = this.items;
    if (!items.includes(target)) return;
    const detail = (e as CustomEvent<VuAccordionItemBeforeOpenChangeDetail>).detail;
    if (detail?.open !== false || this.multiple || this.collapsible || !target.open) return;
    if (!items.some((item) => item !== target && item.open)) e.preventDefault();
  }

  /** Coordinates open state across siblings when an item toggles (single mode closes the others). */
  private handleItemToggle(e: Event): void {
    const target = e.target;
    if (!(target instanceof VuAccordionItem) || !target.open || this.multiple) return;
    const items = this.items;
    if (!items.includes(target)) return;
    for (const item of items) {
      if (item !== target) item._applyGroupOpen(false);
    }
  }

  /** Roving focus across item headers (Arrow Up/Down / Home / End). */
  private handleKeydown(e: KeyboardEvent): void {
    if (this.disabled) return;
    const key = e.key;
    if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;

    const items = this.items;
    if (items.length === 0) return;

    /* Only keys pressed on one of our own item headers navigate; keys from slotted
       body content (inputs, listboxes, nested accordions) keep their default behaviour. */
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || origin.getAttribute("part") !== "header") return;
    const originRoot = origin.getRootNode();
    const owner = originRoot instanceof ShadowRoot ? originRoot.host : null;
    const currentIndex = owner instanceof VuAccordionItem ? items.indexOf(owner) : -1;
    if (currentIndex < 0) return;

    let newIndex: number;
    if (key === "ArrowDown") newIndex = this._nextEnabled(items, currentIndex, 1);
    else if (key === "ArrowUp") newIndex = this._nextEnabled(items, currentIndex, -1);
    else if (key === "Home") newIndex = this._firstEnabled(items);
    else newIndex = this._lastEnabled(items);
    if (newIndex < 0 || newIndex === currentIndex) return;

    const header = items[newIndex].shadowRoot?.querySelector<HTMLElement>('[part="header"]');
    if (header) {
      e.preventDefault();
      header.focus();
    }
  }

  /** Returns the next enabled index in `direction`, stopping at edges; -1 if none. */
  private _nextEnabled(items: VuAccordionItem[], from: number, direction: 1 | -1): number {
    const len = items.length;
    for (let i = from + direction; i >= 0 && i < len; i += direction) {
      if (!items[i].disabled) return i;
    }
    return -1;
  }

  /** Index of the first non-disabled item, or -1 if all disabled. */
  private _firstEnabled(items: VuAccordionItem[]): number {
    for (let i = 0; i < items.length; i++) {
      if (!items[i].disabled) return i;
    }
    return -1;
  }

  /** Index of the last non-disabled item, or -1 if all disabled. */
  private _lastEnabled(items: VuAccordionItem[]): number {
    for (let i = items.length - 1; i >= 0; i--) {
      if (!items[i].disabled) return i;
    }
    return -1;
  }

  /** Drops the cached child list when the default slot's assignments change. */
  private handleSlotChange = (): void => {
    const previous = this._itemsCache ?? [];
    this._itemsCache = null;
    const items = this.items;
    // An item moved elsewhere must not keep the `disabled` this accordion forwarded.
    for (const item of previous) if (!items.includes(item)) this._releaseItemDisabled(item);
    this._syncItems();
  };

  /** Forwards host `disabled` onto direct items without stomping consumer-set item `disabled`. */
  private _syncItems(): void {
    const wantDisabled = this.disabled;
    for (const item of this.items) {
      if (wantDisabled) this._claimItemDisabled(item, true);
      else this._releaseItemDisabled(item);
    }
    this._enforceSingle();
  }

  /** Single mode: keeps only the first open item open (initial markup, slot changes, `multiple` → false). */
  private _enforceSingle(): void {
    if (this.multiple) return;
    let seenOpen = false;
    for (const item of this.items) {
      if (!item.open) continue;
      if (seenOpen) item._applyGroupOpen(false);
      seenOpen = true;
    }
  }

  /** Sets item `disabled` when the item has no own `disabled` attr or this host already claimed it. */
  private _claimItemDisabled(item: VuAccordionItem, value: boolean): void {
    if (!value) {
      this._releaseItemDisabled(item);
      return;
    }
    const owned = this._ownsItemAttr(item, "disabled");
    if (owned || !item.hasAttribute("disabled")) {
      item.disabled = true;
      this._setItemOwnership(item, "disabled", true);
    }
  }

  /** Clears forwarded `disabled` only when this host previously claimed it on the item. */
  private _releaseItemDisabled(item: VuAccordionItem): void {
    if (!this._ownsItemAttr(item, "disabled")) return;
    item.disabled = false;
    this._setItemOwnership(item, "disabled", false);
  }

  private _ownsItemAttr(item: VuAccordionItem, attr: string): boolean {
    return this._ownedAttrs.get(item)?.has(attr) ?? false;
  }

  private _setItemOwnership(item: VuAccordionItem, attr: string, owned: boolean): void {
    let set = this._ownedAttrs.get(item);
    if (!set) {
      if (!owned) return;
      set = new Set();
      this._ownedAttrs.set(item, set);
    }
    if (owned) set.add(attr);
    else set.delete(attr);
  }

  /** Returns the cached list of direct items, or builds it from the default slot. */
  private get items(): VuAccordionItem[] {
    if (!this._itemsCache) {
      const out: VuAccordionItem[] = [];
      const children = this.children;
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (child instanceof VuAccordionItem) out.push(child);
      }
      this._itemsCache = out;
    }
    return this._itemsCache;
  }

  override render() {
    return html`
      <div part="group" role="group" aria-disabled=${this.disabled ? "true" : nothing}>
        <slot @slotchange=${this.handleSlotChange}></slot>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-accordion": VuAccordion;
  }
}
