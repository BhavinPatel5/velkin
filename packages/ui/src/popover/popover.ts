import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  PopoverController,
  type PopoverPreset,
} from "../internals/controllers/popover-controller.js";
import { growFrames } from "../internals/utils/grow-from.js";
import { readMotionDurationMs } from "../internals/utils/motion.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import {
  registerDismissible,
  unregisterDismissible,
} from "../internals/utils/dismissible-stack.js";
import { canUseDocument } from "../internals/utils/env.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { popoverStyles } from "./popover.style.js";
import type {
  VuPopoverAlign,
  VuPopoverAnchor,
  VuPopoverAnchorScope,
  VuPopoverOpenChangeDetail,
  VuPopoverFlipSide,
  VuPopoverMaxWidthMode,
  VuPopoverPlacement,
  VuPopoverPreset,
} from "./popover.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

/** Gap between anchor and surface in px (system constant). */
/** popovers sit 8px from their source (menus and pickers set their own, tighter gaps). */
const POPOVER_GAP_PX = 8;
/** Viewport edge inset for flip/clamp math in px (system constant). */
const POPOVER_VIEWPORT_PADDING_PX = 8;
/** Open reference ms: plays `--vu-duration-normal` unscaled. */
const POPOVER_OPEN_REFERENCE_MS = 220;
/** Close reference ms: plays `--vu-duration-exit` unscaled. */
const POPOVER_CLOSE_REFERENCE_MS = 160;

const POPOVER_PRESETS: readonly VuPopoverPreset[] = ["menu", "sheet", "none"];
const DEFAULT_POPOVER_PRESET: VuPopoverPreset = "menu";

/** Motion role → internal motion preset (menu / sheet / none). */
const POPOVER_PRESET_MOTION: Record<VuPopoverPreset, PopoverPreset> = {
  menu: "iosMenu",
  sheet: "iosSheet",
  none: "none",
};

export type {
  VuPopoverAlign,
  VuPopoverAnchor,
  VuPopoverAnchorScope,
  VuPopoverOpenChangeDetail,
  VuPopoverFlipSide,
  VuPopoverMaxWidthMode,
  VuPopoverPlacement,
  VuPopoverPreset,
} from "./popover.types.js";

/** A change of one of these moves the open surface. */
const POSITION_PROPS: (keyof VuPopover)[] = [
  "placement",
  "align",
  "matchAnchorWidth",
  "maxWidthToViewport",
  "maxWidthMode",
  "flip",
  "flipOrder",
];

/**
 * @element vu-popover
 *
 * @summary A popover component with smart placement and a trigger slot.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/popover
 * @dependency popover-controller
 *
 * @uiVModel open vu-open-change detail=open
 *
 * @slot - Popover body (light DOM for host styling compatibility).
 *
 * @csspart base - Host is the positioned `popover="manual"` surface.
 *
 * @cssproperty --popover-left - Physical viewport `left` (set by PopoverController).
 * @cssproperty --popover-top - Physical viewport `top` (set by PopoverController).
 * @cssproperty --popover-width - Inline size when `matchanchorwidth` is enabled.
 * @cssproperty --menu-overlay-border - Host stroke (defaults to field-border width/color).
 * @cssproperty --popover-padding - Inner inset of the surface (default `--vu-overlay-pad`, the menu panel inset; set `0` for edge-to-edge content).
 *
 * @property {boolean} open - Whether the popover is open.
 * @property {VuPopoverAnchor} anchor - Anchor selector, element, or ref object.
 * @property {VuPopoverAnchorScope} anchorScope - `document` or shadow `root` lookup for selectors.
 * @property {HTMLElement | null} anchorEl - Direct anchor element (JS only).
 * @property {VuPopoverPlacement} placement - Preferred placement before flip.
 * @property {VuPopoverAlign} align - Alignment along the anchor edge.
 * @property {boolean} matchAnchorWidth - Matches surface width to the anchor.
 * @property {boolean} maxWidthToViewport - Caps surface width to the viewport.
 * @property {VuPopoverMaxWidthMode} maxWidthMode - Max-width application strategy.
 * @property {boolean} flip - Enables placement flipping.
 * @property {VuPopoverFlipSide[]} flipOrder - Preferred flip order.
 * @property {VuPopoverPreset} preset - Motion role: `menu` (menu motion), `sheet` (sheet motion) or `none` (no animation). Timing follows the theme `--vu-duration-*` tokens. Default: `"menu"`.
 * @property {boolean} growFromTrigger - Grows out of the anchor and shrinks back into it, in place of the `preset` motion (`none` still turns motion off). Default: `false`.
 * @property {boolean} closeOnEscape - Closes on Escape.
 * @property {boolean} closeOnOutside - Closes on outside pointer down.
 * @property {boolean} restoreFocusOnClose - Restores focus to the prior active element.
 * @property {string} ignoreOutsideSelector - Selector for elements that ignore outside dismiss.
 * @property {string} ignoreOutsideAttr - Attribute marking ignore zones for outside dismiss.
 * @property {string} groupEventName - Optional coordinated group event channel.
 * @property {unknown} groupId - Optional group identifier for coordinated open/close.
 *
 * @method show - Sets `open` to true.
 * @method hide - Sets `open` to false.
 * @method toggle - Toggles `open`.
 * @method reconnectTarget - Re-resolves the anchor and syncs controller state.
 *
 * @fires {CustomEvent<void>} vu-open - When the popover begins opening.
 * @fires {CustomEvent<void>} vu-close - When the popover begins closing.
 * @fires {CustomEvent<VuPopoverOpenChangeDetail>} vu-open-change - When `open` changes.
 */
@customElement("vu-popover")
@withComponentPresets
export class VuPopover extends LitElement {
  static override styles = popoverStyles;

  /** Whether the popover is open. */
  @property({ type: Boolean, reflect: true })
  open = false;

  /** Anchor selector, element, or ref object. */
  @property()
  anchor?: VuPopoverAnchor;

  /** `document` or shadow `root` lookup for selector anchors. */
  @property({ type: String })
  anchorScope: VuPopoverAnchorScope = "document";

  /** Direct anchor element (JS only). */
  @property({ attribute: false })
  anchorEl?: HTMLElement | null;

  /** Preferred placement before flip. */
  @property({ type: String })
  placement: VuPopoverPlacement = "auto";

  /** Alignment along the anchor edge. */
  @property({ type: String })
  align: VuPopoverAlign = "start";

  /** Matches surface width to the anchor. */
  @property({ type: Boolean })
  matchAnchorWidth = false;

  /** Caps surface width to the viewport. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  maxWidthToViewport = true;

  /** Max-width application strategy. */
  @property({ type: String })
  maxWidthMode: VuPopoverMaxWidthMode = "cap";

  /** Enables placement flipping. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  flip = true;

  /** Preferred flip order. */
  @property({ type: Array })
  flipOrder: VuPopoverFlipSide[] = [];

  /** Motion role: `menu` (menu motion), `sheet` (sheet motion) or `none`. */
  @property({ type: String })
  preset: VuPopoverPreset = DEFAULT_POPOVER_PRESET;

  /** Grows out of the anchor and shrinks back into it. */
  @property({ type: Boolean })
  growFromTrigger = false;

  /** Closes on Escape. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  closeOnEscape = true;

  /** Closes on outside pointer down. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  closeOnOutside = true;

  /** Restores focus to the prior active element. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  restoreFocusOnClose = true;

  /** Selector for elements that ignore outside dismiss. */
  @property({ type: String })
  ignoreOutsideSelector = "";

  /** Attribute marking ignore zones for outside dismiss. */
  @property({ type: String })
  ignoreOutsideAttr = "data-popover-ignore-outside";

  /** Optional coordinated group event channel. */
  @property({ type: String })
  groupEventName?: string;

  /** Optional group identifier for coordinated open/close. */
  @property()
  groupId?: unknown;

  private _ready = false;
  private _syncingFromController = false;

  private readonly _popover = new PopoverController(this, {
    getAnchor: () => this.#resolveAnchorEl(),
    getPopover: () => this,
    cssVarLeft: "--popover-left",
    cssVarTop: "--popover-top",
    cssVarWidth: "--popover-width",
    getPlacement: () => this.placement,
    getAlign: () => this.align,
    getGap: () => POPOVER_GAP_PX,
    getPadding: () => POPOVER_VIEWPORT_PADDING_PX,
    getMatchAnchorWidth: () => this.matchAnchorWidth,
    getMaxWidthToViewport: () => this.maxWidthToViewport,
    getMaxWidthMode: () => this.maxWidthMode,
    getFlip: () => this.flip,
    getFlipOrder: () => this.flipOrder,
    getPreset: () => POPOVER_PRESET_MOTION[this.preset] ?? POPOVER_PRESET_MOTION.menu,
    getMotionFrames: (phase) =>
      this.growFromTrigger ? growFrames(this, this.#resolveAnchorEl(), phase) : null,
    getDuration: () => POPOVER_OPEN_REFERENCE_MS,
    getCloseDuration: () => POPOVER_CLOSE_REFERENCE_MS,
    getAnimateReposition: () => true,
    getRepositionMs: () => readMotionDurationMs(this, "fast"),
    getCloseOnEscape: () => false,
    getRestoreFocusOnClose: () => this.restoreFocusOnClose,
    getCloseOnOutside: () => this.closeOnOutside,
    getIgnoreOutsideSelector: () => this.ignoreOutsideSelector,
    getIgnoreOutsideAttr: () => this.ignoreOutsideAttr,
    // Read lazily: field initializers run before attributes / properties are applied.
    getGroupEventName: () => this.groupEventName || undefined,
    getGroupId: () => this.groupId,
    onOpenChange: (next, meta) => {
      this._syncingFromController = true;
      if (this.open !== next) this.open = next;
      this._syncingFromController = false;
      this.#syncDismissible(next);
      this.#syncAnchorAria();
      this.#emitChange(next, meta.reason);
    },
  });

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("popover", "manual");
    if (!this.hasAttribute("part")) {
      this.setAttribute("part", "base");
    }
    this.addEventListener("toggle", this._popover.onToggle);
    // Re-attach after a DOM move (keyed list, keep-alive, portal): firstUpdated does not run again.
    if (this.hasUpdated && !this._ready) this.#activate();
  }

  override firstUpdated(): void {
    this.#activate();
  }

  #activate(): void {
    this._popover.refreshTargets();
    this._ready = true;
    if (this.open) {
      this.#applyOpenToController(false);
    }
    this.#syncAnchorAria();
  }

  override disconnectedCallback(): void {
    unregisterDismissible(this);
    this.#clearAnchorAria();
    this.removeEventListener("toggle", this._popover.onToggle);
    if (this._popover.open) {
      try {
        this._popover.closePopover("api");
      } catch {}
    }
    this._ready = false;
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("preset") && !POPOVER_PRESETS.includes(this.preset)) {
      devWarnInvalidPropValue(
        this,
        "preset",
        String(this.preset),
        POPOVER_PRESETS,
        DEFAULT_POPOVER_PRESET,
      );
      this.preset = DEFAULT_POPOVER_PRESET;
    }
  }

  override updated(changed: PropertyValues<this>): void {
    const anchorChanged =
      changed.has("anchor") || changed.has("anchorScope") || changed.has("anchorEl");

    if (anchorChanged) {
      this._popover.refreshTargets();
    }

    if (changed.has("open") || anchorChanged) {
      if (anchorChanged) this.#ensureAnchorAlive();
      const previous = changed.has("open") ? (changed.get("open") as boolean) : this.open;
      this.#applyOpenToController(previous);
      this.#syncAnchorAria();
    } else if (this._popover.open && POSITION_PROPS.some((prop) => changed.has(prop))) {
      this._popover.position();
    }
  }

  /** Sets `open` to true. */
  show(): void {
    this.open = true;
  }

  /** Sets `open` to false. */
  hide(): void {
    this.open = false;
  }

  /** Toggles `open`. */
  toggle(): void {
    this.open = !this.open;
  }

  /** Re-resolves the anchor and syncs controller state. */
  reconnectTarget(): void {
    this._popover.refreshTargets();
    this.#ensureAnchorAlive();
    this.#applyOpenToController(this.open);
    this.#syncAnchorAria();
  }

  #applyOpenToController(previousOpen: boolean): void {
    if (!this._ready || this._syncingFromController) return;

    if (this.open && !this._popover.open) {
      if (!this.#resolveAnchorEl()) {
        this.#revertOpenWithoutAnchor();
        return;
      }
      this._popover.openPopover();
      return;
    }

    if (!this.open && (previousOpen || this._popover.open)) {
      this._popover.closePopover("api");
    }
  }

  #ensureAnchorAlive(): void {
    if (this.open && !this.#resolveAnchorEl()) {
      this.#revertOpenWithoutAnchor();
      this._popover.closePopover("api");
    }
  }

  /** Closes when open was requested without a resolvable anchor (post-render discovery). */
  #revertOpenWithoutAnchor(): void {
    queueMicrotask(() => {
      if (!this.open || this.#resolveAnchorEl()) return;
      this._syncingFromController = true;
      this.open = false;
      this._syncingFromController = false;
    });
  }

  /** Anchor that currently carries our disclosure ARIA. */
  #ariaAnchor: HTMLElement | null = null;
  private static _idSeq = 0;

  /**
   * APG disclosure: the resolved anchor reports the popup state (`aria-expanded`) and, when it
   * shares a tree with this surface (IDREFs do not cross shadow roots), `aria-controls`.
   * A `vu-button` anchor forwards the state to its inner `<button>`; other role-less custom
   * hosts are left untouched.
   */
  #syncAnchorAria(): void {
    const anchor = this._ready ? this.#resolveAnchorEl() : null;
    if (this.#ariaAnchor && this.#ariaAnchor !== anchor) this.#clearAnchorAria();
    this.#ariaAnchor = anchor;
    if (!anchor) return;
    const popupHost = anchor as HTMLElement & {
      popupExpanded?: boolean | null;
      popupType?: string;
    };
    if (anchor.localName === "vu-button" && "popupExpanded" in anchor) {
      popupHost.popupExpanded = this.open;
      popupHost.popupType = "dialog";
      return;
    }
    if (anchor.localName.includes("-")) return;
    anchor.setAttribute("aria-expanded", String(this.open));
    if (anchor.getRootNode() === this.getRootNode()) {
      if (!this.id) this.id = `vu-popover-${++VuPopover._idSeq}`;
      anchor.setAttribute("aria-controls", this.id);
    } else {
      anchor.removeAttribute("aria-controls");
    }
  }

  #clearAnchorAria(): void {
    const anchor = this.#ariaAnchor;
    this.#ariaAnchor = null;
    if (!anchor) return;
    const popupHost = anchor as HTMLElement & {
      popupExpanded?: boolean | null;
      popupType?: string;
    };
    if (anchor.localName === "vu-button" && "popupExpanded" in anchor) {
      popupHost.popupExpanded = null;
      popupHost.popupType = "";
      return;
    }
    anchor.removeAttribute("aria-expanded");
    anchor.removeAttribute("aria-controls");
  }

  #syncDismissible(open: boolean): void {
    if (!open || !this.closeOnEscape) {
      unregisterDismissible(this);
      return;
    }

    registerDismissible({
      host: this,
      onDismiss: () => {
        this._popover.closePopover("escape");
      },
      canDismiss: () => this.open && this.closeOnEscape,
    });
  }

  #emitChange(open: boolean, reason: VuPopoverOpenChangeDetail["reason"]): void {
    this.dispatchEvent(
      new CustomEvent(open ? "vu-open" : "vu-close", {
        bubbles: true,
        composed: true,
      }),
    );
    this.dispatchEvent(
      new CustomEvent<VuPopoverOpenChangeDetail>("vu-open-change", {
        detail: { open, reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  #resolveMaybeRef(value: unknown): HTMLElement | null {
    if (value instanceof HTMLElement) return value;
    if (value && typeof value === "object" && "value" in value) {
      const el = (value as { value?: unknown }).value;
      return el instanceof HTMLElement ? el : null;
    }
    return null;
  }

  #resolveAnchorEl(): HTMLElement | null {
    if (this.anchorEl instanceof HTMLElement) return this.anchorEl;

    const direct = this.#resolveMaybeRef(this.anchor);
    if (direct) return direct;

    const selector = typeof this.anchor === "string" ? this.anchor.trim() : "";
    if (!selector) return null;

    if (this.anchorScope === "root") {
      const root = this.getRootNode() as Document | ShadowRoot;
      return root.querySelector<HTMLElement>(selector);
    }

    if (!canUseDocument()) return null;
    return document.querySelector<HTMLElement>(selector);
  }

  override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-popover": VuPopover;
  }
}
