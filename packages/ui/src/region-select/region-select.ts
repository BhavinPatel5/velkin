import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { playMoment } from "../internals/utils/moment.js";
import { readMotionDurationMs, readMotionEasing } from "../internals/utils/motion.js";
import { isComposingKey } from "../internals/utils/composition.js";
import type { VuRegion, VuRegionAskDetail } from "./region-select.types.js";
import { regionSelectStyles } from "./region-select.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuRegion, VuRegionAskDetail } from "./region-select.types.js";

/** Smaller drags count as a click. */
const MIN_REGION_PX = 6;
/** How far outside its edges a released region starts. */
const SETTLE_PX = 4;

/**
 * @element vu-region-select
 * @summary Marks an area of any content (a page, a PDF, an image, a board) and asks about it.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/region-select
 * @dependency vu-icon
 * @slot - The content to mark.
 * @property {boolean} active - Dragging draws a region (the content is not interactive meanwhile). Default: `false`.
 * @property {string} placeholder - Prompt placeholder. Default: localized "Ask about this area…".
 * @fires {CustomEvent<VuRegionAskDetail>} vu-region-ask - A question was sent for the marked area (fractions of the content).
 * @fires {CustomEvent<void>} vu-region-cancel - The marked area was dismissed.
 * @method ask - Opens the prompt for a given region (keyboard users and tests).
 * @csspart overlay - Drawing layer.
 * @csspart region - The marked area.
 * @csspart prompt - The question field.
 */
@customElement("vu-region-select")
@localized()
@withComponentPresets
export class VuRegionSelect extends LitElement {
  static override styles = regionSelectStyles;
  static dependencies = { "vu-icon": VuIcon };

  /** Drawing mode. */
  @property({ type: Boolean, reflect: true }) active = false;
  /** Prompt placeholder. */
  @property({ type: String }) placeholder = "";

  @state() private _region: VuRegion | null = null;
  @state() private _drawing = false;
  @state() private _prompt = "";
  private _origin: [number, number] = [0, 0];

  @query('[part="overlay"]') private _overlay!: HTMLElement;

  /** A region just released from a drag settles onto its edges. */
  protected override updated(changed: PropertyValues): void {
    if (!changed.get("_drawing") || !this._region) return;
    const region = this.renderRoot.querySelector<HTMLElement>('[part="region"]');
    if (!region) return;
    const { width, height } = region.getBoundingClientRect();
    const grown = (size: number) => 1 + (2 * SETTLE_PX) / size;
    playMoment(
      region,
      [
        {
          transform: `scale(${grown(width)}, ${grown(height)})`,
          easing: readMotionEasing(region, "pop"),
        },
        { transform: "none" },
      ],
      { durationMs: readMotionDurationMs(region, "normal") },
    );
  }

  /** Opens the prompt for a region (fractions of the content). */
  async ask(region: VuRegion) {
    this._region = region;
    this._drawing = false;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLInputElement>('[part="prompt"] input')?.focus();
  }

  private _frac(e: PointerEvent): [number, number] {
    const r = this._overlay.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    ];
  }

  private _onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this._overlay.setPointerCapture(e.pointerId);
    this._origin = this._frac(e);
    this._drawing = true;
    this._prompt = "";
    this._region = { x: this._origin[0], y: this._origin[1], width: 0, height: 0 };
  };

  private _onMove = (e: PointerEvent) => {
    if (!this._drawing) return;
    const [x, y] = this._frac(e);
    const [ox, oy] = this._origin;
    this._region = {
      x: Math.min(x, ox),
      y: Math.min(y, oy),
      width: Math.abs(x - ox),
      height: Math.abs(y - oy),
    };
  };

  private _onUp = () => {
    if (!this._drawing) return;
    this._drawing = false;
    const r = this._region;
    const box = this._overlay.getBoundingClientRect();
    if (!r || r.width * box.width < MIN_REGION_PX || r.height * box.height < MIN_REGION_PX) {
      this._region = null;
      return;
    }
    void this.ask(r);
  };

  private _cancel() {
    this._region = null;
    this._prompt = "";
    this.dispatchEvent(new CustomEvent("vu-region-cancel", { bubbles: true, composed: true }));
  }

  private _send() {
    const prompt = this._prompt.trim();
    if (!this._region || !prompt) return;
    const region = this._region;
    this._region = null;
    this._prompt = "";
    this.dispatchEvent(
      new CustomEvent<VuRegionAskDetail>("vu-region-ask", {
        detail: { region, prompt },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const r = this._region;
    const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
    const below = r ? r.y + r.height < 0.75 : true;
    return html`
      <div class="content"><slot></slot></div>
      ${
        this.active || r
          ? html`<div
              part="overlay"
              class=${this.active ? "drawing" : ""}
              @pointerdown=${this.active ? this._onDown : null}
              @pointermove=${this._onMove}
              @pointerup=${this._onUp}
              @pointercancel=${this._onUp}
            >
              ${
                r
                  ? html`<div
                      part="region"
                      style=${`left:${pct(r.x)};top:${pct(r.y)};width:${pct(r.width)};height:${pct(r.height)}`}
                    ></div>`
                  : nothing
              }
            </div>`
          : nothing
      }
      ${
        r && !this._drawing
          ? html`<div
              part="prompt"
              role="group"
              aria-label=${msg("Ask about the marked area", { desc: "Region prompt name." })}
              style=${`--region-x:${pct(r.x)};${below ? `top:calc(${pct(r.y + r.height)} + 6px)` : `bottom:calc(${pct(1 - r.y)} + 6px)`}`}
            >
              <vu-icon icon=${ICONS.region} aria-hidden="true"></vu-icon>
              <input
                type="text"
                aria-label=${msg("Question about the marked area", { desc: "Region prompt field." })}
                placeholder=${this.placeholder || msg("Ask about this area…", { desc: "Region prompt placeholder." })}
                .value=${this._prompt}
                @input=${(e: Event) => (this._prompt = (e.target as HTMLInputElement).value)}
                @keydown=${(e: KeyboardEvent) => {
                  // Enter and Escape belong to the input method while a word is being composed.
                  if (isComposingKey(e)) return;
                  if (e.key === "Enter") {
                    e.preventDefault();
                    this._send();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    this._cancel();
                  }
                }}
              />
              <button
                type="button"
                class="send"
                aria-label=${msg("Send", { desc: "Send plan feedback." })}
                ?disabled=${!this._prompt.trim()}
                @click=${this._send}
              >
                <vu-icon icon=${ICONS.arrowUp} aria-hidden="true"></vu-icon>
              </button>
            </div>`
          : nothing
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-region-select": VuRegionSelect;
  }
}
