import { LitElement, html, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { classMap } from "lit/directives/class-map.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import { AnimationController } from "../internals/controllers/animation-controller.js";
import { LayoutAnimateController } from "../internals/controllers/layout-animate-controller.js";
import {
  devTag,
  devWarnInvalidPropValue,
  devWarnOnceForHost,
} from "../internals/utils/dev-warn.js";
import { vuAnimate } from "../internals/utils/lit-animate.js";
import { flipRemove } from "../internals/utils/flip-layout.js";
import { renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { chipStyles } from "./chip.style.js";
import { captureChipCheck } from "./internals/chip-check-motion.js";
import type {
  VuChipChangeDetail,
  VuChipColor,
  VuChipCloseDetail,
  VuChipCloseReason,
  VuChipGroupHost,
  VuChipSize,
  VuChipVariant,
} from "./chip.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import { handOffFocusBeforeRemoval } from "../alert/internals/focus-handoff.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

const CHIP_VARIANTS: readonly VuChipVariant[] = ["soft", "solid"];
const CHIP_SIZES: readonly VuChipSize[] = ["sm", "md", "lg"];

export type {
  VuChipChangeDetail,
  VuChipColor,
  VuChipCloseDetail,
  VuChipCloseReason,
  VuChipSize,
  VuChipVariant,
} from "./chip.types.js";

/**
 * @element vu-chip
 *
 * @summary A chip component for tags and filters with dismiss or toggle actions.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chip
 * @dependency vu-icon
 *
 * @slot - Primary label; when empty, the string `label` prop is shown.
 * @slot start - Leading content before icons and label.
 * @slot end - Trailing content after label and before dismiss.
 *
 * @property {string} label - Plain-text fallback when the default slot has no meaningful content.
 * @property {string} value - Stable id for lists, filters, and `vu-close` / `vu-change` detail.
 * @property {boolean} closable - Shows dismiss control; `close()` fires cancelable `vu-close`. Default: `false`.
 * @property {VuChipColor} color - Intent token only (no arbitrary CSS colors). Default: `"default"`.
 * @property {VuChipSize} size - Compact-control height: `sm`|`md`|`lg` are 24 / 28 / 32px (`--vu-control-height-compact-*`, one step below button). Default: `"md"`.
 * @property {string} startIcon - Iconify id for the leading icon.
 * @property {string} endIcon - Iconify id for the trailing icon.
 * @property {boolean} loading - Hides the label chrome and centres a spinner over the fill (no scrim), like `vu-button`. Default: `false`.
 * @property {boolean} disabled - Disables interaction. Default: `false`.
 * @property {VuChipVariant} variant - Paint recipe (`soft` tinted / `solid` filled capsule). Default: `"soft"`.
 * @property {boolean} selected - Toggle/filter selected state; sets `aria-pressed` when interactive. Default: `false`.
 * @property {boolean} interactive - Renders the label as a `<button>` when `href` is empty. Default: `false`.
 * @property {boolean} iconOnly - Square 1:1 chip; hides the label and uses it as `aria-label`. Default: `false`.
 * @property {string} href - When set, renders the label as an `<a>` instead of static text.
 * @property {string} target - Anchor target when `href` is set.
 * @property {string} rel - Anchor rel when `href` is set.
 * @property {string} closelabel - Accessible name for dismiss; empty uses the locale catalog.
 * @property {string} arialabel - Accessible name override for the interactive label control. A host `aria-label` attribute is used as the fallback.
 *
 * @csspart chip - Outer pill surface.
 * @csspart control - Label region (span, button, or anchor depending on mode).
 * @csspart start - Leading slot wrapper.
 * @csspart end - Trailing slot wrapper.
 * @csspart icon - Each leading or trailing Iconify icon.
 * @csspart check - Leading checkmark shown while a toggle chip is selected.
 * @csspart close - Dismiss control when `closable` (same UI as vu-alert `close`).
 * @csspart loading-overlay - Transparent layer that centres the loading spinner.
 * @csspart loading-spinner - The activity indicator (`vu-spinner`).
 *
 * @cssproperty --chip-block-size - Pill height (defaults to `--vu-csm-compact-min-block-size`).
 * @cssproperty --chip-close-size - Dismiss circle (defaults to the pill height minus 8px; the hit box stays at least 24px).
 * @cssproperty --chip-close-icon - Close icon size.
 * @cssproperty --chip-gap - Inline gap between chip children.
 * @cssproperty --chip-px - Inline padding inside the pill.
 * @cssproperty --chip-font-size - Label font size.
 * @cssproperty --chip-icon-size - Icon font size inside the pill.
 * @cssproperty --chip-radius - Corner radius of the pill.
 *
 * @method close - Fires cancelable `vu-close`; removes the host when not prevented. Focus inside the chip moves to the next (else previous) focusable, e.g. the neighbouring chip.
 *
 * @fires {CustomEvent<VuChipCloseDetail>} vu-close - Cancelable; default action removes the host.
 * @fires {CustomEvent<VuChipChangeDetail>} vu-change - When `interactive` and the user toggles `selected`.
 */
@customElement("vu-chip")
@localized()
@withComponentPresets
export class VuChip extends LitElement {
  static override styles = chipStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-spinner": VuSpinner,
  };

  private readonly _layoutAnim = new LayoutAnimateController(this, {
    preset: "enter-fade-scale",
  });
  private readonly _motion = new AnimationController(this);

  /** Plain-text fallback when the default slot has no meaningful content. */
  @property({ type: String }) label = "";
  /** Stable id for lists, filters, and event detail. */
  @property({ type: String }) value = "";
  /** Shows dismiss control; `close()` fires cancelable `vu-close`. */
  @property({ type: Boolean, reflect: true }) closable = false;

  /** Intent token only (no arbitrary CSS colors). */
  @property({ type: String, reflect: true }) color: VuChipColor = "default";

  /** Padding and font scale preset. */
  @property({ type: String, reflect: true }) size: VuChipSize = "md";

  /** Iconify id for the leading icon. */
  @property({ type: String }) startIcon = "";

  /** Iconify id for the trailing icon. */
  @property({ type: String }) endIcon = "";

  /** Loading overlay; hides label chrome like `vu-button`. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Disables interaction. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Paint recipe. Default: `"soft"`. */
  @property({ type: String, reflect: true }) variant: VuChipVariant = "soft";

  /** Toggle/filter selected state; sets `aria-pressed` when interactive. */
  @property({ type: Boolean, reflect: true }) selected = false;
  /** Renders the label as a `<button>` when `href` is empty. */
  @property({ type: Boolean, reflect: true }) interactive = false;

  /** Square 1:1 chip; hides the label and uses it as `aria-label`. */
  @property({ type: Boolean, reflect: true }) iconOnly = false;

  /** When set, renders the label as an `<a>` instead of static text. */
  @property({ type: String }) href = "";
  /** Anchor target when `href` is set. */
  @property({ type: String }) target = "";
  /** Anchor rel when `href` is set. */
  @property({ type: String }) rel = "";

  /** Accessible name for dismiss; empty uses the locale catalog. */
  @property({ type: String }) closeLabel = "";
  /** Accessible name override for the interactive label control (host `aria-label` attribute is the fallback). */
  @property({ type: String }) override ariaLabel = "";

  /** Host `aria-label` (React / Vue / HTML) names the inner control; the `ariaLabel` prop maps to `arialabel`. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "aria-label") {
      if (old !== value) this.requestUpdate();
      return;
    }
    super.attributeChangedCallback(name, old, value);
  }

  /** @internal Set by `vu-chip-group` for single selection: the control reads as a radio. */
  @state() _radio = false;
  /** @internal The `vu-chip-group` this chip belongs to; it owns the tab stop. */
  _group: VuChipGroupHost | null = null;
  /** @internal Whether Tab stops on this chip while it is in a group. */
  _tabStop = false;

  @state() private _isClosing = false;

  /** Text of slotted content; read after the first render, so it matches the server's HTML. */
  @state() private _slottedText = "";

  /** `href` after scheme validation; empty when unset or blocked (`javascript:` etc.). */
  private _safeHref = "";

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* A re-inserted chip (e.g. undo after removal) must be closable again. */
    this._isClosing = false;
    if (this.hasUpdated) this._watchText();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._textObserver?.disconnect();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("variant") && !CHIP_VARIANTS.includes(this.variant)) {
      devWarnInvalidPropValue(this, "variant", this.variant, CHIP_VARIANTS, "soft");
      this.variant = "soft";
    }
    if (changed.has("size") && !CHIP_SIZES.includes(this.size)) {
      devWarnInvalidPropValue(this, "size", this.size, CHIP_SIZES, "md");
      this.size = "md";
    }
    if (changed.has("href")) {
      this._safeHref = safeUrl(this.href, { source: "vu-chip" }) ?? "";
    }
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
    if (changed.has("href") || changed.has("interactive")) {
      this._warnHrefInteractiveConflict();
    }
  }

  override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    // After this update, so Lit does not warn about a change in it.
    if (this.hasChildNodes()) queueMicrotask(this._readSlottedText);
    this._warnHrefInteractiveConflict();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has("closable")) this._watchText();
    if (changed.has("loading")) {
      this.toggleAttribute("aria-busy", this.loading);
    }
    if (changed.has("_isClosing")) {
      this._layoutAnim.setMotionDisabled(this._isClosing);
    }
    if (this._group) {
      this._syncGroupTabStop();
      this._group._onChipUpdated();
    }
  }

  /** @internal The element a group moves focus to: the control, else the dismiss button. */
  get _focusTarget(): HTMLElement | null {
    if (this.disabled) return null;
    return (
      this.renderRoot?.querySelector<HTMLElement>(':is(a, button)[part="control"]') ??
      this.renderRoot?.querySelector<HTMLElement>('[part="close"]') ??
      null
    );
  }

  /** @internal Writes the group's tab stop to the buttons (plain DOM write, no re-render). */
  _syncGroupTabStop(): void {
    const target = this._focusTarget;
    for (const el of this.renderRoot?.querySelectorAll<HTMLElement>("a, button") ?? []) {
      if (!this._group) {
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-keyshortcuts");
        continue;
      }
      el.tabIndex = el === target && this._tabStop ? 0 : -1;
      if (el === target && this.closable) el.setAttribute("aria-keyshortcuts", "Delete");
      else el.removeAttribute("aria-keyshortcuts");
    }
  }

  private _warnHrefInteractiveConflict(): void {
    if (this._href && this.interactive) {
      devWarnOnceForHost(
        this,
        "href-interactive",
        `${devTag(this)} has both \`href\` and \`interactive\`; \`href\` wins and the chip renders as a link, not a toggle.`,
      );
    }
  }

  /** Fires cancelable `vu-close`; animates out then removes the host when not prevented. */
  async close(reason: VuChipCloseReason = "method"): Promise<void> {
    if (this._isClosing) return;

    const event = new CustomEvent<VuChipCloseDetail>("vu-close", {
      detail: {
        label: this.label,
        value: this.value,
        reason,
      },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (!this.dispatchEvent(event)) return;

    this._isClosing = true;
    await this.updateComplete;

    const surface = this.renderRoot.querySelector('[part="chip"]') as HTMLElement | null;
    if (!surface) {
      this._detach();
      return;
    }

    await new Promise<void>((resolve) => {
      const animation = this._motion.exitFadeScale(surface, {
        toScale: 0.97,
        transformOrigin: "center center",
        onFinish: resolve,
      });
      if (!animation) resolve();
    });
    this._detach();
  }

  /**
   * Removes the host, first handing keyboard focus to a neighbour (next chip, else previous).
   * Siblings glide into the freed space (FLIP, transform only; instant under reduced motion).
   */
  private _detach(): void {
    handOffFocusBeforeRemoval(this);
    if (!this.parentNode) return;
    flipRemove(this, { scope: this });
  }

  private get _isInert(): boolean {
    return this.disabled || this.loading;
  }

  private get _href(): string {
    return this._safeHref;
  }

  private get _isLink(): boolean {
    return this._href.length > 0 && !this._isInert;
  }

  /** Toggle chips keep their `<button>` while `loading` / `disabled` so focus and `aria-pressed` survive. */
  private get _isToggle(): boolean {
    return this.interactive && !this._href;
  }

  private get _contentAriaLabel(): string | typeof nothing {
    const explicit = this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || "";
    if (explicit) return explicit;
    if (this.iconOnly || this._isLink || this._isToggle) {
      const fallback = this.label.trim();
      return fallback || nothing;
    }
    return nothing;
  }

  /** The chip's own text, so the remove buttons of several chips can be told apart. */
  private get _removeLabel(): string {
    const custom = this.closeLabel.trim();
    if (custom) return custom;
    const name =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this._slottedText ||
      this.label.trim();
    return name
      ? msg(str`Remove ${name}`, { desc: "Accessible name for removing a pivot field chip." })
      : msg("Remove chip", { desc: "Accessible name for the chip dismiss control." });
  }

  /** Text changed in place fires no `slotchange`; only the dismiss button is named after it. */
  private _textObserver: MutationObserver | null = null;

  private _watchText(): void {
    this._textObserver?.disconnect();
    if (!this.closable || typeof MutationObserver === "undefined") return;
    this._textObserver ??= new MutationObserver(this._readSlottedText);
    this._textObserver.observe(this, { characterData: true, childList: true, subtree: true });
    /* It can have changed while nothing was watching. */
    queueMicrotask(this._readSlottedText);
  }

  private _readSlottedText = (): void => {
    this._slottedText = Array.from(this.childNodes)
      .filter((node) => !(node instanceof Element && node.slot) && node.nodeType !== 8)
      .map((node) => node.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  };

  private _onDismissClick = (e: Event) => {
    e.stopPropagation();
    if (this._isInert) {
      e.preventDefault();
      return;
    }
    this.close("user");
  };

  private _onContentClick = (e: Event) => {
    if (!this._isToggle || this._isInert) return;
    e.preventDefault();
    /* Like a native radio, pressing the chosen chip keeps it chosen. */
    if (this._radio && this.selected) return;
    const next = !this.selected;
    const play = captureChipCheck(this.renderRoot);
    this.selected = next;
    void this.updateComplete.then(play);
    this.dispatchEvent(
      new CustomEvent<VuChipChangeDetail>("vu-change", {
        detail: {
          selected: next,
          value: this.value,
          label: this.label,
        },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private _renderLabelBody() {
    const startIcon = this.startIcon.trim();
    const endIcon = this.endIcon.trim();

    /* A selected toggle chip leads with a checkmark, so selection never relies on colour alone. */
    const showCheck = this.selected && this.interactive && !this.href && !this.iconOnly;
    return html`
      ${when(
        showCheck,
        () => html`
          <span class="icon check" part="check">${renderDrawnMark("check", true)}</span>
        `,
      )}
      <span part="start">
        <slot name="start"></slot>
      </span>
      ${when(
        startIcon,
        () => html` <vu-icon class="icon" part="icon" icon="${startIcon}"></vu-icon> `,
      )}
      <span class="label" ?hidden=${this.iconOnly}
        ><slot ?hidden=${this.iconOnly} @slotchange=${this._readSlottedText}
          >${this.label}</slot
        ></span
      >
      ${when(
        endIcon,
        () => html` <vu-icon class="icon icon-end" part="icon" icon="${endIcon}"></vu-icon> `,
      )}
      <span part="end">
        <slot name="end"></slot>
      </span>
    `;
  }

  private _renderContent() {
    const body = this._renderLabelBody();
    const sharedClass = "content";

    if (this._isLink) {
      return html`
        <a
          part="control"
          class=${sharedClass}
          href=${this._href}
          target=${this.target || nothing}
          rel=${this.rel || nothing}
          aria-label=${this._contentAriaLabel}
        >
          ${body}
        </a>
      `;
    }

    if (this._isToggle) {
      return html`
        <button
          part="control"
          class=${sharedClass}
          type="button"
          role=${this._radio ? "radio" : nothing}
          aria-checked=${this._radio ? (this.selected ? "true" : "false") : nothing}
          aria-pressed=${this._radio ? nothing : this.selected ? "true" : "false"}
          aria-label=${this._contentAriaLabel}
          ?disabled=${this.disabled}
          aria-disabled=${this.loading && !this.disabled ? "true" : nothing}
          aria-busy=${this.loading ? "true" : nothing}
          @click=${this._onContentClick}
        >
          ${body}
        </button>
      `;
    }

    return html`
      <span
        part="control"
        class=${sharedClass}
        role=${this.iconOnly ? "img" : nothing}
        aria-label=${this._contentAriaLabel}
      >
        ${body}
      </span>
    `;
  }

  override render() {
    const chipClass = classMap({
      chip: true,
      [this.variant]: true,
      loading: this.loading,
      selected: this.selected,
      interactive: this.interactive || this._isLink,
      "is-closing": this._isClosing,
    });

    return html`
      <div class=${chipClass} part="chip" ${vuAnimate(this, { preset: "enter-fade-scale" })}>
        ${this._renderContent()}
        ${when(
          this.closable,
          () => html`
            <button
              part="close"
              type="button"
              aria-label=${this._removeLabel}
              ?disabled=${this.disabled}
              aria-disabled=${this.loading && !this.disabled ? "true" : nothing}
              @click=${this._onDismissClick}
            >
              <vu-icon icon=${ICONS.close}></vu-icon>
            </button>
          `,
        )}
        ${when(
          this.loading,
          () => html`
            <div class="loading-overlay" part="loading-overlay">
              <vu-spinner
                class="loading-spinner"
                part="loading-spinner"
                aria-hidden="true"
              ></vu-spinner>
            </div>
          `,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chip": VuChip;
  }
}
