import { LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { drawMark } from "../internals/styles/drawn-mark.css.js";
import { dropdownItemStyles } from "./dropdown-item.style.js";
import {
  renderDropdownItemBase,
  type DropdownItemRenderHost,
} from "./internals/dropdown-item.render.js";
import {
  clearDropdownItemSubmenuHoverTimers,
  onDropdownItemRowPointerEnter,
  onDropdownItemRowPointerLeave,
  onDropdownItemSubmenuSlotChange,
  promoteDropdownItemSubmenuFlyouts,
  unwireDropdownItemSubmenu,
} from "./internals/dropdown-item.submenu.js";
import type {
  VuDropdownItemColor,
  VuDropdownItemKind,
  VuDropdownItemSelectDetail,
  VuDropdownItemSize,
} from "./dropdown-item.types.js";
import type { DropdownItemSubmenuHost, SubmenuFlyout } from "./internals/dropdown-item.submenu.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuDropdownItemColor,
  VuDropdownItemKind,
  VuDropdownItemSelectDetail,
  VuDropdownItemSize,
} from "./dropdown-item.types.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

const DROPDOWN_ITEM_COLORS: readonly VuDropdownItemColor[] = ["default", "danger"];

/**
 * @element vu-dropdown-item
 *
 * @summary A dropdown item component with icons, shortcuts, and menu semantics.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/dropdown
 * @dependency vu-icon
 *
 * @uiVModel selected vu-select
 * @uiVModel checked vu-select detail=checked
 *
 * @slot - Primary label when the `label` prop is empty.
 * @slot start - Leading icon or markup (overrides `startIcon` when assigned).
 * @slot hint - Secondary line; overrides the `hint` prop when assigned.
 * @slot end - Trailing icon or markup (overrides `endIcon` when assigned).
 * @slot submenu - Nested `<vu-dropdown trigger="submenu">` flyout; ArrowRight opens it.
 *
 * @csspart base - Interactive row (`role="menuitem"` or checkbox/radio variant).
 * @csspart start - Leading slot / icon wrapper.
 * @csspart stack - Label + hint column.
 * @csspart label - Primary line.
 * @csspart hint - Secondary line.
 * @csspart trailing - Shortcut, badge, and end slot cluster.
 * @csspart shortcut - Keyboard shortcut pill.
 * @csspart badge - Trailing badge pill.
 * @csspart end - Trailing slot / icon wrapper.
 * @csspart check - Checkbox/radio affordance when `kind` is not `default`.
 *
 * @property {string} value - Stable token for selection (`vu-select` detail and parent `value`).
 * @property {string} label - Primary text when the default slot is empty.
 * @property {string} hint - Secondary line when the `hint` slot is empty.
 * @property {string} startIcon - Iconify id for the leading icon.
 * @property {string} endIcon - Iconify id for the trailing icon.
 * @property {string} shortcut - Shortcut hint in the trailing cluster.
 * @property {string} badge - Badge text in the trailing cluster (danger tint when `color="danger"`).
 * @property {string} href - When set, renders an anchor row (`role="menuitem"`).
 * @property {string} target - Anchor target (`_blank`, `_self`, …).
 * @property {string} rel - Anchor `rel` (auto `noopener noreferrer` for `_blank`).
 * @property {VuDropdownItemKind} kind - `default`, `checkbox`, or `radio` row semantics.
 * @property {boolean} checked - Checked state for `checkbox` / `radio` rows.
 * @property {boolean} disabled - Non-interactive row (`aria-disabled`; still focusable in menus).
 * @property {boolean} selected - Selected/active visual (parent-owned state).
 * @property {VuDropdownItemColor} color - Row role: `default` or `danger` (destructive). Other values fall back to `default`. Default: `default`.
 * @property {VuDropdownItemSize} size - Row density. Default: `md`.
 *
 * @method getLabel - Returns the effective label string.
 * @method hasSubmenu - True when a nested flyout is slotted in `submenu`.
 * @method openSubmenu - Opens the nested flyout.
 * @method closeSubmenu - Closes the nested flyout.
 * @method activate - Programmatically activates the row.
 * @method focus - Focuses the row for keyboard navigation.
 *
 * @fires {CustomEvent<VuDropdownItemSelectDetail>} vu-select - Row activation; toggles `checked` for checkbox rows on Space.
 */
@customElement("vu-dropdown-item")
@withComponentPresets
export class VuDropdownItem extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = dropdownItemStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Submit / selection token; falls back to `label` when empty. */
  @property(reflectString)
  value = "";

  /** Primary text when the default slot is empty. */
  @property({ type: String })
  label = "";

  /** Secondary line when the `hint` slot is empty. */
  @property({ type: String })
  hint = "";

  /** Iconify id for the leading icon. */
  @property({ type: String })
  startIcon = "";

  /** Iconify id for the trailing icon. */
  @property({ type: String })
  endIcon = "";

  /** Shortcut hint in the trailing cluster. */
  @property({ type: String })
  shortcut = "";

  /** Badge text in the trailing cluster. */
  @property({ type: String })
  badge = "";

  /** When set, renders an anchor row. */
  @property({ type: String })
  href = "";

  /** Anchor target. */
  @property({ type: String })
  target = "";

  /** Anchor rel; defaults to `noopener noreferrer` when `target="_blank"`. */
  @property({ type: String })
  rel = "";

  /** Row semantics for checkbox/radio menus. */
  @property({ type: String, reflect: true })
  kind: VuDropdownItemKind = "default";

  /** Checked state for checkbox/radio rows. */
  @property({ type: Boolean, reflect: true })
  checked = false;

  /** Non-interactive row. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Selected visual; parent updates after `vu-select`. */
  @property({ type: Boolean, reflect: true })
  selected = false;

  /** Row role: `default` or `danger` (destructive action). */
  @property({ type: String, reflect: true })
  color: VuDropdownItemColor = "default";

  /** Row density. */
  @property({ type: String, reflect: true })
  size: VuDropdownItemSize = "md";

  /** @internal Roving tabindex from `<vu-dropdown>`; only one row uses `0`. */
  @property({ type: Number })
  menuTabIndex = -1;

  /**
   * @internal The pointer is over another enabled row of the same panel. A menu shows one
   * highlight at a time, so the keyboard-focus fill steps back until the pointer leaves that row.
   */
  @state()
  _peerHovered = false;

  /** @internal Set by the menu when a sibling row has a leading icon, so all labels line up. */
  @state()
  _reserveStart = false;

  @query('slot[name="submenu"]')
  private _submenuSlot!: HTMLSlotElement;

  private _submenuFlyout: SubmenuFlyout | null = null;
  private _submenuChangeHandler: ((e: Event) => void) | null = null;
  private _submenuHoverHandler: ((e: Event) => void) | null = null;
  private _submenuOpenTimeout: number | null = null;
  private _submenuCloseTimeout: number | null = null;

  private get _submenuHost(): DropdownItemSubmenuHost {
    return this as unknown as DropdownItemSubmenuHost;
  }

  private get _renderHost(): DropdownItemRenderHost {
    return this as unknown as DropdownItemRenderHost;
  }

  private get _hasSubmenu(): boolean {
    return !!this._submenuFlyout;
  }

  private get _submenuOpen(): boolean {
    return this._submenuFlyout?.open ?? false;
  }

  private get _isLink(): boolean {
    return !!this.href.trim();
  }

  private get _role(): string {
    if (this.kind === "checkbox") return "menuitemcheckbox";
    if (this.kind === "radio") return "menuitemradio";
    return "menuitem";
  }

  private _effectiveLabel(): string {
    const fromProp = this.label.trim();
    if (fromProp) return fromProp;
    for (const child of this.childNodes) {
      if (child instanceof HTMLElement && child.tagName.toLowerCase() === "vu-dropdown") {
        continue;
      }
      const text = child.textContent?.trim();
      if (text) return text;
    }
    return "";
  }

  private _effectiveValue(): string {
    const v = this.value.trim();
    if (v) return v;
    return this._effectiveLabel();
  }

  private _effectiveRel(): string | undefined {
    const rel = this.rel.trim();
    if (rel) return rel;
    if (this.target === "_blank") return "noopener noreferrer";
    return undefined;
  }

  private _badgeTone(): "neutral" | "danger" {
    return this.color === "danger" ? "danger" : "neutral";
  }

  /** @internal True when this row draws something in the leading column. */
  hasLeading(): boolean {
    return (
      this.kind !== "default" ||
      !!this.startIcon ||
      [...this.children].some((el) => el.slot === "start")
    );
  }

  /** Returns the effective label string. */
  getLabel(): string {
    return this._effectiveLabel();
  }

  /** True when a nested flyout is slotted in `submenu`. */
  hasSubmenu(): boolean {
    return this._hasSubmenu;
  }

  /** Opens the nested flyout. */
  openSubmenu(): void {
    this._submenuFlyout?.show();
  }

  /** Closes the nested flyout. */
  closeSubmenu(): void {
    this._submenuFlyout?.hide();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("color") && !DROPDOWN_ITEM_COLORS.includes(this.color)) {
      devWarnInvalidPropValue(this, "color", this.color, DROPDOWN_ITEM_COLORS, "default");
      this.color = "default";
    }
  }

  /** The row's `aria-expanded` reads the flyout's `open`: re-render when the flyout toggles. */
  private readonly _onFlyoutOpenChange = (event: Event): void => {
    if (event.target === this._submenuFlyout) this.requestUpdate();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("vu-open-change", this._onFlyoutOpenChange);
    promoteDropdownItemSubmenuFlyouts(this._submenuHost);
    // Re-attach after a DOM move: `disconnectedCallback` unwired the flyout and neither
    // firstUpdated nor slotchange runs again.
    if (this.hasUpdated) onDropdownItemSubmenuSlotChange(this._submenuHost);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("vu-open-change", this._onFlyoutOpenChange);
    clearDropdownItemSubmenuHoverTimers(this._submenuHost);
    unwireDropdownItemSubmenu(this._submenuHost);
  }

  /** Programmatically activates the row. */
  activate(): void {
    if (this.disabled) return;
    if (this._hasSubmenu) {
      this.openSubmenu();
      return;
    }
    if (this.kind === "checkbox") {
      this.checked = !this.checked;
    } else if (this.kind === "radio") {
      this.checked = true;
    }
    this._emitSelect();
  }

  /** Focuses the row for keyboard navigation. */
  override focus(): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus();
  }

  private _emitSelect(): void {
    this.dispatchEvent(
      new CustomEvent<VuDropdownItemSelectDetail>("vu-select", {
        detail: {
          value: this._effectiveValue(),
          label: this._effectiveLabel(),
          color: this.color,
          selected: this.selected,
          kind: this.kind,
          checked: this.checked,
          href: this.href,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * The submenu flyout is slotted inside this row's `[part=base]`, so activation from one of
   * its rows bubbles (composed) through here: that event belongs to the nested row, not to us.
   */
  private _fromSubmenu(e: Event): boolean {
    const flyout = this._submenuFlyout;
    return !!flyout && e.composedPath().includes(flyout);
  }

  private _onActivate = (e: Event): void => {
    if (this._fromSubmenu(e)) return;
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (this._hasSubmenu && !this._isLink) {
      e.preventDefault();
      e.stopPropagation();
      this.openSubmenu();
      return;
    }
    if (this._isLink) {
      this._emitSelect();
      return;
    }
    if (this.kind === "checkbox") {
      e.preventDefault();
      this._tick(!this.checked);
    } else if (this.kind === "radio") {
      this._tick(true);
    }
    this._emitSelect();
  };

  /** A person changed the tick, so it draws itself; one that the app sets is simply there. */
  private _tick(checked: boolean): void {
    if (this.checked === checked) return;
    this.checked = checked;
    if (!checked) return;
    void this.updateComplete.then(() => {
      const check = this.shadowRoot?.querySelector('[part="check"]');
      if (check) drawMark(check);
    });
  }

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (this._fromSubmenu(e)) return;
    if (this.disabled) return;
    if (this._isLink) {
      if (e.key === " ") e.preventDefault();
      return;
    }
    if (this._hasSubmenu && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
      this.openSubmenu();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (this.kind === "checkbox" && e.key === " ") {
        this._tick(!this.checked);
      } else if (this.kind === "radio") {
        this._tick(true);
      }
      this._emitSelect();
    }
  };

  override firstUpdated(): void {
    onDropdownItemSubmenuSlotChange(this._submenuHost);
  }

  private _onSubmenuSlotChange = (): void => onDropdownItemSubmenuSlotChange(this._submenuHost);

  /** Flags the other rows of this panel (same parent) while the pointer is over this row. */
  private _markPeersHovered(on: boolean): void {
    const parent = this.parentElement;
    if (!parent) return;
    for (const row of parent.children) {
      if (row !== this && row instanceof VuDropdownItem) row._peerHovered = on;
    }
  }

  private _onRowPointerEnter = (): void => {
    if (!this.disabled) this._markPeersHovered(true);
    onDropdownItemRowPointerEnter(this._submenuHost);
  };

  private _onRowPointerLeave = (): void => {
    this._markPeersHovered(false);
    onDropdownItemRowPointerLeave(this._submenuHost);
  };

  override render() {
    const checkedAttr =
      this.kind === "checkbox" || this.kind === "radio"
        ? this.checked
          ? "true"
          : "false"
        : nothing;

    return renderDropdownItemBase(this._renderHost, checkedAttr);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-dropdown-item": VuDropdownItem;
  }
}
