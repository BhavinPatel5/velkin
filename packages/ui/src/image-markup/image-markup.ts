import { html, LitElement, nothing, svg, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { safeCssValue } from "../internals/utils/css-value.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { drawShape } from "./internals/image-markup-motion.js";
import type {
  VuMarkupCrop,
  VuMarkupDoneDetail,
  VuMarkupShape,
  VuMarkupTool,
} from "./image-markup.types.js";
import { imageMarkupStyles } from "./image-markup.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuMarkupCrop,
  VuMarkupDoneDetail,
  VuMarkupShape,
  VuMarkupTool,
} from "./image-markup.types.js";

/** Mark colours: strong on screenshots in both light and dark content. */
const COLORS = ["#ff3b30", "#ffcc00", "#34c759", "#0a84ff", "#ffffff", "#1c1c1e"];

type State = { shapes: VuMarkupShape[]; crop: VuMarkupCrop | null };

/**
 * @element vu-image-markup
 * @summary An image markup editor for attachments: draw, point with arrows, box, label and crop before sending.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/image-markup
 * @dependency vu-icon
 * @dependency vu-button
 * @property {string} src - Image to mark up. To export, it must be same-origin, a `blob:` / `data:` URL, or served with CORS.
 * @property {string} alt - Description of the image.
 * @property {VuMarkupTool} tool - Current tool. Default: `"pen"`.
 * @property {string} color - Current colour. Default: red.
 * @fires {CustomEvent<VuMarkupDoneDetail>} vu-done - Done: the flattened PNG (or `null` when the image cannot be exported) with the marks and crop.
 * @fires {CustomEvent<void>} vu-cancel - Cancel.
 * @method toBlob - Flattens the image, marks and crop into a PNG.
 * @csspart toolbar - Tools, colours and actions.
 * @csspart canvas - The image with its marks.
 */
@customElement("vu-image-markup")
@localized()
@withComponentPresets
export class VuImageMarkup extends LitElement {
  static override styles = imageMarkupStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-button": VuButton };

  /** Image to mark up. */
  @property({ type: String }) src = "";
  /** Image description. */
  @property({ type: String }) alt = "";
  /** Current tool. */
  @property({ type: String }) tool: VuMarkupTool = "pen";
  /** Current colour. */
  @property({ type: String }) color = COLORS[0]!;

  @state() private _shapes: VuMarkupShape[] = [];
  @state() private _crop: VuMarkupCrop | null = null;
  @state() private _draft: VuMarkupShape | VuMarkupCrop | null = null;
  @state() private _size = { w: 0, h: 0 };
  @state() private _textAt: { x: number; y: number } | null = null;
  private _undo: State[] = [];
  private _redo: State[] = [];
  /** The last mark came back by Redo; one that was drawn by hand is there already. */
  private _drawLast = false;

  @query("img") private _img!: HTMLImageElement;
  @query("svg") private _svg!: SVGSVGElement;

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("src")) {
      this._shapes = [];
      this._crop = null;
      this._undo = [];
      this._redo = [];
      /* Of the old image; the new one may never load. */
      this._size = { w: 0, h: 0 };
      this._draft = null;
      this._textAt = null;
    }
  }

  protected override updated(): void {
    if (!this._drawLast) return;
    this._drawLast = false;
    const shape = this._svg?.children[this._shapes.length - 1];
    if (shape) drawShape(this, shape);
  }

  /** Marks so far. */
  get shapes(): VuMarkupShape[] {
    return this._shapes;
  }

  private _commit(next: State) {
    this._undo.push({ shapes: this._shapes, crop: this._crop });
    this._redo = [];
    this._shapes = next.shapes;
    this._crop = next.crop;
  }

  /** Undoes the last mark or crop. */
  undo() {
    const prev = this._undo.pop();
    if (!prev) return;
    this._redo.push({ shapes: this._shapes, crop: this._crop });
    this._shapes = prev.shapes;
    this._crop = prev.crop;
  }

  /** Redoes what was undone. */
  redo() {
    const next = this._redo.pop();
    if (!next) return;
    this._drawLast = next.shapes.length > this._shapes.length;
    this._undo.push({ shapes: this._shapes, crop: this._crop });
    this._shapes = next.shapes;
    this._crop = next.crop;
  }

  private _point(e: MouseEvent): [number, number] {
    const r = this._svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * this._size.w;
    const y = ((e.clientY - r.top) / r.height) * this._size.h;
    const clamp = (v: number, max: number) => Math.round(Math.max(0, Math.min(max, v)) * 10) / 10;
    return [clamp(x, this._size.w), clamp(y, this._size.h)];
  }

  private _onDown = (e: PointerEvent) => {
    if (!this._size.w || e.button !== 0) return;
    if (this.tool === "text") return;
    const [x, y] = this._point(e);
    this._svg.setPointerCapture(e.pointerId);
    if (this.tool === "pen") this._draft = { type: "pen", color: this.color, points: [[x, y]] };
    else if (this.tool === "crop") this._draft = { x, y, width: 0, height: 0 };
    else this._draft = { type: this.tool, color: this.color, x1: x, y1: y, x2: x, y2: y };
  };

  /** On click, not on press: the press itself still moves the focus and would close the field. */
  private _onClick = (e: MouseEvent) => {
    if (!this._size.w || this.tool !== "text") return;
    const [x, y] = this._point(e);
    this._textAt = { x, y };
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLInputElement>(".text-entry")?.focus(),
    );
  };

  private _onMove = (e: PointerEvent) => {
    const d = this._draft;
    if (!d) return;
    const [x, y] = this._point(e);
    if ("points" in d) this._draft = { ...d, points: [...d.points, [x, y]] };
    else if ("x1" in d) this._draft = { ...d, x2: x, y2: y };
    else if ("width" in d) this._draft = { ...d, width: x - d.x, height: y - d.y };
  };

  private _onUp = () => {
    const d = this._draft;
    this._draft = null;
    if (!d) return;
    if ("width" in d) {
      const crop = {
        x: Math.min(d.x, d.x + d.width),
        y: Math.min(d.y, d.y + d.height),
        width: Math.abs(d.width),
        height: Math.abs(d.height),
      };
      if (crop.width > 8 && crop.height > 8) this._commit({ shapes: this._shapes, crop });
      return;
    }
    if ("x1" in d && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) < 4) return;
    if ("points" in d && d.points.length < 2) return;
    this._commit({ shapes: [...this._shapes, d as VuMarkupShape], crop: this._crop });
  };

  private _placeText(value: string) {
    const at = this._textAt;
    this._textAt = null;
    if (at && value.trim()) {
      this._commit({
        shapes: [
          ...this._shapes,
          { type: "text", color: this.color, x: at.x, y: at.y, text: value.trim() },
        ],
        crop: this._crop,
      });
    }
  }

  /** The radio group is one tab stop; the arrow keys pick the next colour. */
  private _onColorKey = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const forward = resolveIsRtl(this) ? "ArrowLeft" : "ArrowRight";
    let step: number;
    if (e.key === forward || e.key === "ArrowDown") step = 1;
    else if (e.key.startsWith("Arrow")) step = -1;
    else return;
    e.preventDefault();
    const swatches = [
      ...this.renderRoot.querySelectorAll<HTMLButtonElement>('.colors [role="radio"]'),
    ];
    const at = swatches.indexOf(e.target as HTMLButtonElement);
    const next = (at + step + COLORS.length) % COLORS.length;
    this.color = COLORS[next]!;
    swatches[next]!.focus();
  };

  /** The last step disables its own button: focus goes to the opposite one. */
  private async _step(e: MouseEvent, run: () => void) {
    const button = e.currentTarget as HTMLButtonElement;
    run();
    if (!e.detail) this._drawLast = false;
    await this.updateComplete;
    if (!button.disabled) return;
    this.renderRoot.querySelector<HTMLElement>(".step:not(:disabled)")?.focus();
  }

  /** The text field goes away: focus returns to the tool it belongs to. */
  private _focusTool() {
    this.renderRoot.querySelector<HTMLElement>('.tool[aria-pressed="true"]')?.focus();
  }

  private _onKey = (e: KeyboardEvent) => {
    /* The text field takes back its own typing. */
    if (e.target instanceof HTMLInputElement) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
      this._drawLast = false;
    }
  };

  private _stroke(): number {
    return Math.max(2, Math.round(Math.max(this._size.w, this._size.h) / 250));
  }

  private _shape(s: VuMarkupShape) {
    const w = this._stroke();
    switch (s.type) {
      case "pen":
        return svg`<polyline points=${s.points.map((p) => p.join(",")).join(" ")} fill="none" stroke=${s.color} stroke-width=${w} stroke-linecap="round" stroke-linejoin="round"></polyline>`;
      case "rect":
        return svg`<rect x=${Math.min(s.x1, s.x2)} y=${Math.min(s.y1, s.y2)} width=${Math.abs(s.x2 - s.x1)} height=${Math.abs(s.y2 - s.y1)} rx=${w * 2} fill="none" stroke=${s.color} stroke-width=${w}></rect>`;
      case "ellipse":
        return svg`<ellipse cx=${(s.x1 + s.x2) / 2} cy=${(s.y1 + s.y2) / 2} rx=${Math.abs(s.x2 - s.x1) / 2} ry=${Math.abs(s.y2 - s.y1) / 2} fill="none" stroke=${s.color} stroke-width=${w}></ellipse>`;
      case "arrow": {
        const a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
        const head = w * 5;
        const p1 = [s.x2 - head * Math.cos(a - 0.45), s.y2 - head * Math.sin(a - 0.45)];
        const p2 = [s.x2 - head * Math.cos(a + 0.45), s.y2 - head * Math.sin(a + 0.45)];
        return svg`<g stroke=${s.color} stroke-width=${w} stroke-linecap="round" fill="none"><line x1=${s.x1} y1=${s.y1} x2=${s.x2} y2=${s.y2}></line><polyline points=${`${p1.join(",")} ${s.x2},${s.y2} ${p2.join(",")}`} stroke-linejoin="round"></polyline></g>`;
      }
      case "text":
        return svg`<text x=${s.x} y=${s.y} fill=${s.color} font-size=${w * 9} font-family="system-ui, sans-serif" font-weight="600" paint-order="stroke" stroke=${s.color === "#1c1c1e" ? "#ffffff" : "#1c1c1e"} stroke-width=${w * 0.8}>${s.text}</text>`;
    }
  }

  /** Flattens the image, marks and crop into a PNG; `null` if the image is cross-origin without CORS. */
  async toBlob(): Promise<Blob | null> {
    const img = this._img;
    /* A broken image also counts as complete. */
    if (!img?.complete || !img.naturalWidth || !this._size.w) return null;
    const crop = this._crop ?? { x: 0, y: 0, width: this._size.w, height: this._size.h };
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(crop.width);
    canvas.height = Math.round(crop.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, -crop.x, -crop.y);
    const marks = this._svg.cloneNode(true) as SVGSVGElement;
    marks.querySelectorAll(".crop-shade, .draft").forEach((n) => n.remove());
    marks.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    marks.setAttribute("width", String(this._size.w));
    marks.setAttribute("height", String(this._size.h));
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(marks))}`;
    const overlay = new Image();
    await new Promise<void>((resolve) => {
      overlay.onload = () => resolve();
      overlay.onerror = () => resolve();
      overlay.src = url;
    });
    ctx.drawImage(overlay, -crop.x, -crop.y);
    try {
      return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    } catch {
      return null;
    }
  }

  private async _done() {
    const blob = await this.toBlob();
    this.dispatchEvent(
      new CustomEvent<VuMarkupDoneDetail>("vu-done", {
        detail: { blob, shapes: this._shapes, crop: this._crop },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _toolButton(tool: VuMarkupTool, icon: string, name: string) {
    return html`<button
      type="button"
      class="tool"
      aria-pressed=${this.tool === tool ? "true" : "false"}
      aria-label=${name}
      title=${name}
      @click=${() => (this.tool = tool)}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  override render() {
    const { w, h } = this._size;
    const d = this._draft;
    const crop = this._crop;
    return html`
      <div class="wrap" @keydown=${this._onKey}>
        <div
          part="toolbar"
          role="toolbar"
          aria-label=${msg("Markup tools", { desc: "Image markup toolbar." })}
        >
          ${this._toolButton("pen", ICONS.pen, msg("Draw", { desc: "Markup tool." }))}
          ${this._toolButton("arrow", ICONS.shapeArrow, msg("Arrow", { desc: "Markup tool." }))}
          ${this._toolButton("rect", ICONS.shapeRect, msg("Rectangle", { desc: "Markup tool." }))}
          ${this._toolButton("ellipse", ICONS.shapeEllipse, msg("Ellipse", { desc: "Markup tool." }))}
          ${this._toolButton("text", ICONS.textTool, msg("Text", { desc: "File kind label: text." }))}
          ${this._toolButton("crop", ICONS.crop, msg("Crop", { desc: "Markup tool." }))}
          <span class="sep" aria-hidden="true"></span>
          <div
            class="colors"
            role="radiogroup"
            aria-label=${msg("Colour", { desc: "Markup colour picker." })}
            @keydown=${this._onColorKey}
          >
            ${COLORS.map(
              (c, i) =>
                html`<button
                  type="button"
                  class="swatch"
                  role="radio"
                  aria-checked=${this.color === c ? "true" : "false"}
                  tabindex=${i === Math.max(0, COLORS.indexOf(this.color)) ? "0" : "-1"}
                  aria-label=${
                    [
                      msg("Red", { desc: "Accessible name for the red channel slider." }),
                      msg("Yellow", { desc: "Colour name." }),
                      msg("Green", { desc: "Accessible name for the green channel slider." }),
                      msg("Blue", { desc: "Accessible name for the blue channel slider." }),
                      msg("White", { desc: "Colour name." }),
                      msg("Black", { desc: "Colour name." }),
                    ][i]
                  }
                  style=${`--swatch: ${c}`}
                  @click=${() => (this.color = c)}
                ></button>`,
            )}
          </div>
          <span class="sep" aria-hidden="true"></span>
          <button
            type="button"
            class="tool step"
            aria-label=${msg("Undo", { desc: "Undo a change." })}
            title=${msg("Undo", { desc: "Undo a change." })}
            ?disabled=${!this._undo.length}
            @click=${(e: MouseEvent) => this._step(e, () => this.undo())}
          >
            <vu-icon icon=${ICONS.undo} aria-hidden="true"></vu-icon>
          </button>
          <button
            type="button"
            class="tool step"
            aria-label=${msg("Redo", { desc: "Redo a change." })}
            title=${msg("Redo", { desc: "Redo a change." })}
            ?disabled=${!this._redo.length}
            @click=${(e: MouseEvent) => this._step(e, () => this.redo())}
          >
            <vu-icon icon=${ICONS.redo} aria-hidden="true"></vu-icon>
          </button>
          <span class="grow"></span>
          <span class="finish">
            <vu-button
              size="sm"
              variant="ghost"
              @click=${() => this.dispatchEvent(new CustomEvent("vu-cancel", { bubbles: true, composed: true }))}
              >${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}</vu-button
            >
            <vu-button size="sm" color="primary" @click=${this._done}
              >${msg("Done", { desc: "Agent plan status: done." })}</vu-button
            >
          </span>
        </div>
        <div part="canvas" class="tool-${this.tool}">
          <div class="stage" style=${w ? `aspect-ratio: ${w} / ${h}` : ""}>
            <img
              src=${this.src}
              alt=${this.alt}
              crossorigin="anonymous"
              @load=${(e: Event) => {
                const img = e.target as HTMLImageElement;
                this._size = { w: img.naturalWidth, h: img.naturalHeight };
              }}
            />
            ${
              w
                ? // eslint-disable-next-line lit-a11y/click-events-have-key-events -- picks a point on the image, like the pointer drawing tools
                  html`<svg
                    viewBox=${`0 0 ${w} ${h}`}
                    role="img"
                    aria-label=${msg("Drawing area", { desc: "Image markup canvas." })}
                    @pointerdown=${this._onDown}
                    @pointermove=${this._onMove}
                    @pointerup=${this._onUp}
                    @pointercancel=${this._onUp}
                    @click=${this._onClick}
                  >
                    ${this._shapes.map((s) => this._shape(s))}
                    ${d && !("width" in d) ? svg`<g class="draft">${this._shape(d)}</g>` : nothing}
                    ${(() => {
                      const c =
                        d && "width" in d
                          ? {
                              x: Math.min(d.x, d.x + d.width),
                              y: Math.min(d.y, d.y + d.height),
                              width: Math.abs(d.width),
                              height: Math.abs(d.height),
                            }
                          : crop;
                      if (!c) return nothing;
                      return svg`<path class="crop-shade" fill-rule="evenodd" d=${`M0 0H${w}V${h}H0Z M${c.x} ${c.y}h${c.width}v${c.height}h${-c.width}Z`}></path>
                      <rect class="crop-shade crop-edge" x=${c.x} y=${c.y} width=${c.width} height=${c.height} fill="none"></rect>`;
                    })()}
                  </svg>`
                : nothing
            }
            ${
              this._textAt
                ? html`<input
                    class="text-entry"
                    type="text"
                    aria-label=${msg("Label text", { desc: "Image markup text field." })}
                    style=${`left: ${(this._textAt.x / w) * 100}%; top: ${(this._textAt.y / h) * 100}%; color: ${safeCssValue(this.color)}`}
                    @keydown=${(e: KeyboardEvent) => {
                      // Enter and Escape belong to the input method while a word is being composed.
                      if (isComposingKey(e)) return;
                      if (e.key !== "Enter" && e.key !== "Escape") return;
                      /* Used up here, so a dialog around the editor stays open. */
                      e.preventDefault();
                      if (e.key === "Enter") this._placeText((e.target as HTMLInputElement).value);
                      else this._textAt = null;
                      this._focusTool();
                    }}
                    @blur=${(e: FocusEvent) => this._textAt && this._placeText((e.target as HTMLInputElement).value)}
                  />`
                : nothing
            }
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-image-markup": VuImageMarkup;
  }
}
