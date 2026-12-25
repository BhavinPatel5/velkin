import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { localized } from "@lit/localize";
import { msg, str } from "../internals/utils/localize.js";
import { VuAvatar } from "../avatar/avatar.js";
import type { VuAvatarRadius, VuAvatarSize } from "../avatar/avatar.types.js";
import { avatarGroupStyles } from "./avatar-group.style.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";

/** Allowed `radius` values; anything else normalizes to `"full"`. */
const AVATAR_GROUP_RADII: readonly VuAvatarRadius[] = ["full", "md"];

const AVATAR_TAG = "vu-avatar";

/**
 * @element vu-avatar-group
 *
 * @summary An avatar group component that stacks overlapping avatars.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/avatar-group
 * @dependency vu-avatar
 *
 * @slot - One or more `<vu-avatar>` children.
 * @slot overflow - Custom `+N` overflow indicator.
 *
 * @property {number} max - Maximum avatars shown; `0` shows all. Default: `0`.
 * @property {number} total - Explicit total when extras are outside the slot. Default: `0`.
 * @property {VuAvatarSize} size - Uniform size forwarded to children. Default: `"md"`.
 * @property {VuAvatarRadius} radius - Uniform radius forwarded to children: `"full"` or `"md"`. Default: `"full"`.
 * @property {boolean} bordered - Forwards bordered ring to children. Default: `true`.
 * @property {boolean} disabled - Disables the group and forwards to children (an avatar's own `disabled` / `hidden` is never overwritten; consumer-hidden avatars are skipped). Default: `false`.
 *
 * @csspart group - Flex container for avatars and overflow tile.
 * @csspart overflow - Auto-rendered `+N` avatar tile.
 *
 * @cssproperty --avatar-group-overlap - Negative overlap between adjacent avatars.
 * @cssproperty --avatar-bordered-gap-color - Forwarded gap fill for bordered child rings (defaults to page background).
 */
@customElement("vu-avatar-group")
@localized()
@withComponentPresets
export class VuAvatarGroup extends LitElement {
  static override styles = avatarGroupStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-avatar": VuAvatar,
  };

  /** Maximum avatars shown; `0` shows all. */
  @property({ type: Number })
  max = 0;

  /** Explicit total when extras are outside the slot. */
  @property({ type: Number })
  total = 0;

  /** Uniform size forwarded to children. */
  @property({ type: String, reflect: true })
  size: VuAvatarSize = "md";

  /** Uniform radius forwarded to children. */
  @property({ type: String, reflect: true })
  radius: VuAvatarRadius = "full";

  /** Forwards bordered ring to children. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  bordered = true;

  /** Disables the group and forwards to children. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** True when the consumer assigned `slot="overflow"` content. */
  @state()
  private _overflowSlotFilled = false;

  /** Avatar attributes this group set (`disabled`, `hidden`); only these are ever released. */
  private readonly _owned = new Map<VuAvatar, Set<"disabled" | "hidden">>();

  private _owns(el: Element, attr: "disabled" | "hidden"): boolean {
    return this._owned.get(el as VuAvatar)?.has(attr) ?? false;
  }

  private _setOwned(el: VuAvatar, attr: "disabled" | "hidden", owned: boolean): void {
    let set = this._owned.get(el);
    if (!set) {
      if (!owned) return;
      set = new Set();
      this._owned.set(el, set);
    }
    if (owned) set.add(attr);
    else set.delete(attr);
  }

  /** Live cache of slotted elements; @state so slot changes trigger a re-render and the derived getters recompute. */
  @state()
  private _slottedChildren: Element[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    this._slottedChildren = Array.from(this.children).filter((el) => !el.getAttribute("slot"));
    this._syncOverflowSlot();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("radius") && !AVATAR_GROUP_RADII.includes(this.radius)) {
      devWarnInvalidPropValue(this, "radius", this.radius, AVATAR_GROUP_RADII, "full");
      this.radius = "full";
    }
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
  }

  override updated(_changed: PropertyValues<this>): void {
    this._forwardAttributes();
  }

  /** Slotted `vu-avatar` elements, minus avatars the consumer hid themselves. */
  private get _avatars(): HTMLElement[] {
    return this._slottedChildren.filter(
      (el): el is HTMLElement =>
        el.tagName.toLowerCase() === AVATAR_TAG &&
        !((el as HTMLElement).hidden && !this._owns(el, "hidden")),
    );
  }

  /** Visible-avatar cap (`max` floored and clamped against the actual child count; `0` means show all). */
  private get _limit(): number {
    const count = this._avatars.length;
    const max = Number.isFinite(this.max) ? Math.floor(this.max) : 0;
    return max > 0 ? Math.min(max, count) : count;
  }

  /** Number of overflow avatars (`total - limit`); drives the `+N` indicator. */
  private get _overflow(): number {
    const total = Number.isFinite(this.total) ? Math.floor(this.total) : 0;
    const totalCount = total > 0 ? total : this._avatars.length;
    return Math.max(0, totalCount - this._limit);
  }

  /** Forwards group `disabled` without stomping an avatar's own `disabled`. */
  private _syncDisabled(av: VuAvatar): void {
    if (this.disabled) {
      if (this._owns(av, "disabled") || !av.hasAttribute("disabled")) {
        av.disabled = true;
        this._setOwned(av, "disabled", true);
      }
    } else if (this._owns(av, "disabled")) {
      av.disabled = false;
      this._setOwned(av, "disabled", false);
    }
  }

  /** Mirrors group props onto every slotted avatar; runs post-render so overflow math is settled first. */
  private _forwardAttributes(): void {
    const avatars = this._avatars;
    const limit = this._limit;
    const visible = avatars.slice(0, limit);
    const hidden = avatars.slice(limit);

    visible.forEach((av, i) => {
      if (!(av instanceof VuAvatar)) return;
      av.size = this.size;
      av.radius = this.radius;
      av.bordered = this.bordered;
      this._syncDisabled(av);
      if (this._owns(av, "hidden")) {
        av.hidden = false;
        this._setOwned(av, "hidden", false);
      }
      av.style.setProperty("position", "relative");
      /* Stack: the leading avatar is on top; each later one (and the +N tile) tucks behind. */
      av.style.setProperty("z-index", String(visible.length + 1 - i));
    });

    const overflowZ = "0";
    this.style.setProperty("--avatar-group-overflow-z", overflowZ);

    const overflowTile = this.renderRoot?.querySelector('[part="overflow"]') as HTMLElement | null;
    if (overflowTile) {
      overflowTile.style.setProperty("position", "relative");
      overflowTile.style.setProperty("z-index", overflowZ);
    }

    Array.from(this.children)
      .filter((el) => el.getAttribute("slot") === "overflow")
      .forEach((el) => {
        const node = el as HTMLElement;
        node.style.setProperty("position", "relative");
        node.style.setProperty("z-index", overflowZ);
      });

    hidden.forEach((av) => {
      if (!(av instanceof VuAvatar)) return;
      this._syncDisabled(av);
      if (!av.hidden) {
        av.hidden = true;
        this._setOwned(av, "hidden", true);
      }
    });
  }

  /** Clears `hidden` / `disabled` this group set on avatars that are no longer its own. */
  private _releaseDeparted(): void {
    for (const [av, attrs] of this._owned) {
      if (this._slottedChildren.includes(av)) continue;
      if (attrs.has("hidden")) av.hidden = false;
      if (attrs.has("disabled")) av.disabled = false;
      this._owned.delete(av);
    }
  }

  private _refreshSlottedChildren(): void {
    const slot = this.renderRoot?.querySelector("slot:not([name])") as HTMLSlotElement | null;
    const assigned = slot?.assignedElements({ flatten: false });
    if (assigned && assigned.length > 0) {
      this._slottedChildren = assigned;
      return;
    }
    this._slottedChildren = Array.from(this.children).filter((el) => !el.getAttribute("slot"));
  }

  private _syncOverflowSlot(): void {
    this._overflowSlotFilled = Array.from(this.children).some(
      (el) => el.getAttribute("slot") === "overflow",
    );
  }

  private _onOverflowSlotChange = (): void => {
    this._syncOverflowSlot();
  };

  private _onSlotChange = (): void => {
    this._refreshSlottedChildren();
    this._releaseDeparted();
    this._forwardAttributes();
  };

  override render() {
    const overflow = this._overflow;
    return html`
      <div part="group" role="group" aria-disabled=${this.disabled ? "true" : nothing}>
        <slot @slotchange=${this._onSlotChange}></slot>
        <slot name="overflow" @slotchange=${this._onOverflowSlotChange}>
          ${
            overflow > 0 && !this._overflowSlotFilled
              ? html`<vu-avatar
                  part="overflow"
                  size=${this.size}
                  radius=${this.radius}
                  ?bordered=${this.bordered}
                  ?disabled=${this.disabled}
                  .alt=${msg(str`${overflow} more`, {
                    desc: "Accessible name for the avatar-group overflow tile (count of hidden avatars).",
                  })}
                  ><span dir="ltr">+${overflow}</span></vu-avatar
                >`
              : nothing
          }
        </slot>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-avatar-group": VuAvatarGroup;
  }
}
