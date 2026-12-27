import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuTab } from "../tab/tab.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { SAFE_EMBED_SCHEMES, safeUrl } from "../internals/utils/safe-url.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { captureLoadingBar, captureScreen } from "./internals/preview-motion.js";
import type {
  VuPreviewDevice,
  VuPreviewDeviceDetail,
  VuPreviewNavigateDetail,
} from "./preview-panel.types.js";
import { previewPanelStyles } from "./preview-panel.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuPreviewDevice,
  VuPreviewDeviceDetail,
  VuPreviewNavigateDetail,
} from "./preview-panel.types.js";

/** Pages the frame may load; `data:` pages always get an origin of their own. */
const FRAME_URL = {
  schemes: [...SAFE_EMBED_SCHEMES, "about"],
  allowDataMime: /./,
  source: "vu-preview-panel",
};

/**
 * @element vu-preview-panel
 * @summary A preview panel component that shows a running app or page in a framed view with browser controls.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/preview-panel
 * @dependency vu-icon
 * @dependency vu-tab
 * @slot - Content shown when `src` is empty (a rendered component, an image, an empty state).
 * @property {string} src - Page to load in the frame.
 * @property {string} url - Address shown in the field; defaults to `src`.
 * @property {string} label - Accessible name of the frame. Default: localized "Preview".
 * @property {VuPreviewDevice} device - `desktop` (full width), `tablet` or `mobile`. Default: `"desktop"`.
 * @property {boolean} loading - Shows the loading bar; set while `src` loads and cleared when the frame loads. Default: `false`.
 * @property {boolean} canGoBack - Enables Back. Default: `false`.
 * @property {boolean} canGoForward - Enables Forward. Default: `false`.
 * @property {boolean} readonly - The address can't be edited. Default: `false`.
 * @property {string} sandbox - Frame sandbox. Default: `"allow-scripts allow-forms"` (no same-origin access).
 * @fires {CustomEvent<VuPreviewNavigateDetail>} vu-navigate - An address was entered.
 * @fires {CustomEvent<void>} vu-reload - Reload was pressed (the frame also reloads itself).
 * @fires {CustomEvent<void>} vu-back - Back was pressed.
 * @fires {CustomEvent<void>} vu-forward - Forward was pressed.
 * @fires {CustomEvent<VuPreviewDeviceDetail>} vu-device-change - The width changed.
 * @csspart base - Outer surface.
 * @csspart toolbar - Controls row.
 * @csspart address - Address field.
 * @csspart viewport - Area around the frame.
 * @csspart frame - The iframe.
 */
@customElement("vu-preview-panel")
@localized()
@withComponentPresets
export class VuPreviewPanel extends LitElement {
  static override styles = previewPanelStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-tab": VuTab };

  /** Page to load. */
  @property({ type: String }) src = "";
  /** Address shown. */
  @property({ type: String }) url = "";
  /** Accessible name of the frame. */
  @property({ type: String }) label = "";
  /** Preview width. */
  @property({ type: String, reflect: true }) device: VuPreviewDevice = "desktop";
  /** Loading bar. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Enables Back. */
  @property({ type: Boolean }) canGoBack = false;
  /** Enables Forward. */
  @property({ type: Boolean }) canGoForward = false;
  /** Address can't be edited. */
  @property({ type: Boolean }) readonly = false;
  /** Frame sandbox. */
  @property({ type: String }) sandbox = "allow-scripts allow-forms";

  @state() private _draft: string | null = null;

  /** `src` when it is safe to load. */
  private get _frameSrc(): string | undefined {
    return safeUrl(this.src, FRAME_URL);
  }

  /** The last device was picked with the pointer: its width glides. */
  private _pointer = false;
  private _plays: ((() => void) | null)[] = [];

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("src")) {
      if (this._frameSrc) this.loading = true;
      /* The frame is gone, so its load event will not come. */
      else if (this.hasUpdated && !changed.has("loading")) this.loading = false;
    }
    if (changed.has("src") || changed.has("url")) this._draft = null;
    const bar = this.renderRoot?.querySelector<HTMLElement>(".bar");
    if (bar && changed.get("loading") && !this.loading) this._plays.push(captureLoadingBar(bar));
  }

  protected override updated(): void {
    for (const play of this._plays.splice(0)) play?.();
  }

  private _emit<T>(type: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _reload() {
    const frame = this.renderRoot.querySelector("iframe");
    const src = this._frameSrc;
    if (frame && src) {
      this.loading = true;
      /* Re-assigning the address reloads without needing access to the frame's document. */
      frame.src = src;
    }
    this._emit("vu-reload");
  }

  private _submit(e: Event) {
    e.preventDefault();
    const url = (this._draft ?? (this.url || this.src)).trim();
    this._draft = null;
    if (url) this._emit<VuPreviewNavigateDetail>("vu-navigate", { url });
  }

  private _setDevice(device: VuPreviewDevice) {
    if (device === this.device) return;
    const [viewport, screen] = ['[part="viewport"]', ".screen"].map((part) =>
      this.renderRoot.querySelector<HTMLElement>(part)!,
    );
    if (this._pointer) this._plays.push(captureScreen(viewport!, screen!));
    this.device = device;
    this._emit<VuPreviewDeviceDetail>("vu-device-change", { device });
  }

  private _tool(icon: string, name: string, onClick: () => void, disabled = false) {
    return html`<button
      type="button"
      class="tool"
      aria-label=${name}
      title=${name}
      ?disabled=${disabled}
      @click=${onClick}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  override render() {
    const address = this._draft ?? (this.url || this.src);
    const frameSrc = this._frameSrc;
    const openHref = safeUrl(this.url) ?? safeUrl(this.src);
    const devices: [VuPreviewDevice, string, string][] = [
      ["desktop", ICONS.deviceDesktop, msg("Desktop Width", { desc: "Preview width option." })],
      ["tablet", ICONS.deviceTablet, msg("Tablet Width", { desc: "Preview width option." })],
      ["mobile", ICONS.devicePhone, msg("Phone Width", { desc: "Preview width option." })],
    ];
    const name = this.label || msg("Preview", { desc: "Artifact view." });
    return html`
      <div part="base">
        <div part="toolbar">
          ${this._tool(
            ICONS.back,
            msg("Back", { desc: "Tutorial previous step button label." }),
            () => this._emit("vu-back"),
            !this.canGoBack,
          )}
          ${this._tool(
            ICONS.forward,
            msg("Forward", { desc: "Preview forward." }),
            () => this._emit("vu-forward"),
            !this.canGoForward,
          )}
          ${this._tool(ICONS.reset, msg("Reload", { desc: "Reload the preview." }), () =>
            this._reload(),
          )}
          <form class="address-form" @submit=${this._submit}>
            <input
              part="address"
              type="text"
              inputmode="url"
              spellcheck="false"
              autocomplete="off"
              aria-label=${msg("Address", { desc: "Preview address field." })}
              .value=${address}
              ?readonly=${this.readonly}
              @input=${(e: Event) => (this._draft = (e.target as HTMLInputElement).value)}
              @keydown=${(e: KeyboardEvent) => {
                if (isComposingKey(e)) return;
                if (e.key === "Escape" && this._draft !== null) {
                  /* Used here: an overlay around the panel stays open. */
                  e.preventDefault();
                  this._draft = null;
                  (e.target as HTMLInputElement).value = this.url || this.src;
                }
              }}
            />
          </form>
          <vu-tab
            class="devices"
            size="sm"
            iconOnly
            label=${msg("Preview width", { desc: "Preview width options group." })}
            .states=${devices.map(([d, icon, label]) => ({ value: d, icon, ariaLabel: label }))}
            .value=${this.device}
            @pointerdown=${() => (this._pointer = true)}
            @keydown=${() => (this._pointer = false)}
            @vu-change=${(e: CustomEvent<{ value: string }>) => {
              e.stopPropagation();
              this._setDevice(e.detail.value as VuPreviewDevice);
            }}
          ></vu-tab>
          ${
            openHref
              ? html`<a
                  class="tool"
                  href=${openHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label=${msg("Open in a New Tab", { desc: "Open the preview in a browser tab." })}
                  title=${msg("Open in a New Tab", { desc: "Open the preview in a browser tab." })}
                  ><vu-icon icon=${ICONS.openInNew} aria-hidden="true"></vu-icon
                ></a>`
              : nothing
          }
          <span class="progress" aria-hidden="true"><span class="bar"></span></span>
        </div>
        <div part="viewport">
          <div class="screen">
            ${
              frameSrc
                ? html`<iframe
                    part="frame"
                    title=${name}
                    src=${frameSrc}
                    sandbox=${this.sandbox}
                    aria-busy=${this.loading ? "true" : "false"}
                    @load=${() => (this.loading = false)}
                  ></iframe>`
                : html`<slot></slot>`
            }
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-preview-panel": VuPreviewPanel;
  }
}
