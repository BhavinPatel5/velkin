import { localized } from "@lit/localize";
import { html, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { msg } from "../internals/utils/localize.js";
import { repeat } from "lit/directives/repeat.js";
import { VuColorSwatch } from "../color-swatch/color-swatch.js";
import {
  parseCssColor,
  rgbToHex,
  rgbToHexA,
  rgbToHsl,
  rgbToHsv,
} from "../internals/utils/color-conversion.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { HostLabel } from "../internals/form/host-label.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { renderFieldErrors } from "../internals/form/field-validation-render.js";
import { colorSwatchPickerStyles } from "./color-swatch-picker.style.js";
import type {
  VuColorSwatchPickerChangeDetail,
  VuColorSwatchPickerColor,
  VuColorSwatchPickerLayout,
  VuColorSwatchPickerShape,
  VuColorSwatchSize,
} from "./color-swatch-picker.types.js";
import { glideMark } from "../internals/utils/mark-glide.js";
import { isUserSetProp } from "../internals/utils/component-presets.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuColorSwatchPickerChangeDetail,
  VuColorSwatchPickerColor,
  VuColorSwatchPickerLayout,
  VuColorSwatchPickerShape,
  VuColorSwatchSize,
} from "./color-swatch-picker.types.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { reflectString } from "../internals/utils/reflect-string.js";

const LAYOUTS = new Set<VuColorSwatchPickerLayout>(["grid", "stack"]);
const SHAPES = new Set<VuColorSwatchPickerShape>(["circle", "square"]);
const SIZES = new Set<VuColorSwatchSize>(["sm", "md", "lg"]);
/** `vu-color-swatch` built-ins; anything else came from the consumer or a preset. */
const SWATCH_DEFAULTS = { size: "md", shape: "circle" } as const;

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-color-swatch-picker
 *
 * @summary A color swatch picker component with preset or custom palettes.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/color-swatch-picker
 * @dependency vu-color-swatch
 *
 * @slot - Optional `<vu-color-swatch>` children (composition mode). When non-empty, `colors` is ignored.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @csspart base - Swatch container (grid or stack).
 * @csspart field - Column that stacks the palette and optional error.
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 *
 * @cssproperty --color-swatch-picker-columns - Fixed column count for grid; `0` = auto-fill.
 * @cssproperty --color-swatch-picker-gap - Gap between swatches.
 * @cssproperty --color-swatch-picker-width - Container width (`auto` by default).
 *
 * @fires {CustomEvent<VuColorSwatchPickerChangeDetail>} vu-change - Selection changed.
 * @fires {CustomEvent} vu-invalid - When validation messages are recomputed while `validationActive`.
 *
 * Forms: `name` + `value`; `defaultvalue` seeds `<form>.reset()`. Inherits `disabled`, `required`, validity.
 */
@customElement("vu-color-swatch-picker")
@localized()
@withComponentPresets
export class VuColorSwatchPicker extends FormControlBase {
  static override styles = colorSwatchPickerStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-color-swatch": VuColorSwatch,
  };

  /** Current selection (`swatch.value` or `swatch.color` when value is empty). */
  @property(reflectString)
  value = "";

  /** Auto-mode palette (CSS strings); ignored when slotted swatches exist. */
  @property({ type: Array })
  colors: string[] = [];

  /** Grid column count; `0` = auto-fill (grid layout only). */
  @property({ type: Number, reflect: true })
  columns = 0;

  /** Swatch size forwarded to each chip. */
  @property({ type: String, reflect: true })
  size: VuColorSwatchSize = "md";

  /** Swatch outline: `circle` (default) or `square`. */
  @property({ type: String, reflect: true })
  shape: VuColorSwatchPickerShape = "circle";

  /** `grid` (default) or vertical `stack`. */
  @property({ type: String, reflect: true })
  layout: VuColorSwatchPickerLayout = "grid";

  @property({ type: Boolean, reflect: true })
  checkerboard = false;

  /** Accessible name for the radiogroup; empty uses the locale catalog. */
  @property({ type: String })
  label = "";

  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true })
  showErrors = false;

  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true })
  validationActive = false;

  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true })
  invalid = false;

  /** True after the initial form-reset snapshot was captured. */
  private _formDefaultCaptured = false;

  /** Per-swatch `disabled` set by the consumer (composition mode), kept across syncs. */
  private _authoredDisabled = new WeakMap<VuColorSwatch, boolean>();
  /** Last `disabled` this picker wrote to each swatch (detects consumer changes). */
  private _writtenDisabled = new WeakMap<VuColorSwatch, boolean>();

  /** Last `size` / `shape` this picker wrote to each swatch (detects consumer changes). */
  private _forwarded = new WeakMap<VuColorSwatch, Partial<Record<"size" | "shape", string>>>();

  @state()
  private _slotCount = 0;

  @state() validationErrors: string[] = [];

  private readonly _hostLabel = new HostLabel(this);
  private readonly _validation = new FieldValidationController(this, "vu-csp");

  @query("slot:not([name])")
  private _slot!: HTMLSlotElement | null;

  @query('[part="base"]')
  private _base!: HTMLElement | null;

  /** The swatch the user chose last: two swatches may share a color. */
  private _picked: VuColorSwatch | null = null;

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (!LAYOUTS.has(this.layout)) this.layout = "grid";
    if (!SHAPES.has(this.shape)) this.shape = "circle";
    if (!SIZES.has(this.size)) this.size = "md";
  }

  override updated(changed: PropertyValues): void {
    if (changed.has("columns") || changed.has("size") || changed.has("layout")) {
      if (this.layout === "grid") {
        this.style.setProperty(
          "--color-swatch-picker-template",
          this.columns > 0
            ? `repeat(${this.columns}, minmax(0, max-content))`
            : "repeat(auto-fill, minmax(min-content, max-content))",
        );
      }
    }
    if (
      changed.has("value") ||
      changed.has("colors") ||
      changed.has("disabled") ||
      changed.has("readonly") ||
      changed.has("size") ||
      changed.has("shape") ||
      changed.has("checkerboard") ||
      changed.has("layout")
    ) {
      this._syncChildren();
    }
    this._applyA11y();
    super.updated(changed);
    if (changed.has("defaultValue")) {
      this._seedFormDefault();
    }
    if (
      changed.has("value") ||
      changed.has("name") ||
      changed.has("disabled") ||
      changed.has("required") ||
      changed.has("colors")
    ) {
      this.syncFormValue();
      this.syncValidity();
    }
  }

  protected override getFormValue(): FormState {
    if (!this.name) return null;
    return this.value || null;
  }

  protected override setValueFromFormState(formState: FormState): void {
    this.value = typeof formState === "string" ? formState : "";
  }

  /** The swatch in the tab order. */
  private _activeSwatch(): VuColorSwatch | undefined {
    return this.getSwatches().find((swatch) => swatch.tabIndex === 0);
  }

  /** Focuses the swatch in the tab order (the host itself is not focusable). */
  override focus(options?: FocusOptions): void {
    this._activeSwatch()?.focus(options);
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this._activeSwatch() ?? this._base ?? undefined;
  }

  protected override isEmpty(): boolean {
    return !this.value;
  }

  private _fieldValidators() {
    return [requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage)];
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this._validation.clear();
  }

  protected override getNativeControl(): HTMLElement | null {
    return null;
  }

  private _seedFormDefault(): void {
    const explicit = this.defaultValue.trim();
    this.captureDefaultValue(explicit || this.value);
    this._formDefaultCaptured = true;
  }

  /** A blocked native submit (or `checkValidity()`) reports here; `vu-form` handles its own fields first. */
  private _onInvalid = (): void => {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
    this.addEventListener("keydown", this._onKeydown);
    this._applyA11y();
    this._seedFormDefault();
  }

  override firstUpdated(): void {
    queueMicrotask(() => this._refreshFromSlot());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this._onKeydown);
  }

  getSwatches(): VuColorSwatch[] {
    if (this._slotCount > 0) {
      return (this._slot?.assignedElements({ flatten: true }) as VuColorSwatch[]) ?? [];
    }
    return Array.from(this._base?.querySelectorAll("vu-color-swatch") ?? []) as VuColorSwatch[];
  }

  private _onSlotChange = (): void => {
    this._refreshFromSlot();
  };

  private _refreshFromSlot(): void {
    const slotted = (this._slot?.assignedElements({ flatten: true }) ?? []).filter(
      (n) => n.tagName?.toLowerCase() === "vu-color-swatch",
    );
    this._slotCount = slotted.length;
    this._syncChildren();
    /* The validity anchor is a swatch, known only now. */
    this.syncValidity();
  }

  private _parsedColor(css: string): VuColorSwatchPickerColor | null {
    const p = parseCssColor(css);
    if (!p) return null;
    const hsv = rgbToHsv(p.rgb);
    const hsl = rgbToHsl(p.rgb);
    const hex = p.alpha < 1 ? rgbToHexA(p.rgb, p.alpha) : rgbToHex(p.rgb);
    return { css, rgb: p.rgb, alpha: p.alpha, hsv, hsl, hex };
  }

  private _changeDetail(swatch: VuColorSwatch, index: number): VuColorSwatchPickerChangeDetail {
    const color = swatch.color;
    const value = swatch.value || swatch.color;
    return {
      value,
      color,
      index,
      parsed: this._parsedColor(color),
    };
  }

  /** Consumer-authored `disabled` for `swatch`, updated when it differs from what we wrote. */
  private _authoredSwatchDisabled(swatch: VuColorSwatch): boolean {
    const written = this._writtenDisabled.get(swatch);
    if (written === undefined || swatch.disabled !== written) {
      this._authoredDisabled.set(swatch, swatch.disabled);
    }
    return this._authoredDisabled.get(swatch) ?? false;
  }

  /** Writes `size` / `shape` unless the consumer set them on the swatch (its reflected default does not count). */
  private _forward(swatch: VuColorSwatch): void {
    const written = this._forwarded.get(swatch) ?? {};
    const inherits = (prop: "size" | "shape"): boolean =>
      written[prop] === undefined
        ? swatch[prop] === SWATCH_DEFAULTS[prop] && !isUserSetProp(swatch, prop)
        : swatch[prop] === written[prop];
    if (inherits("size")) swatch.size = written.size = this.size;
    if (inherits("shape")) swatch.shape = written.shape = this.shape;
    this._forwarded.set(swatch, written);
  }

  private _syncChildren(): void {
    const swatches = this.getSwatches();
    if (!swatches.length) return;
    swatches.forEach((swatch) => {
      const disabled = this.disabled || this._authoredSwatchDisabled(swatch);
      swatch.disabled = disabled;
      this._writtenDisabled.set(swatch, disabled);
    });
    const chosen = this._chosenSwatch(swatches);
    let activeIndex = swatches.findIndex((s) => s === chosen && !s.disabled);
    if (activeIndex < 0) activeIndex = swatches.findIndex((s) => !s.disabled);
    swatches.forEach((swatch, i) => {
      swatch.selectable = true;
      swatch.readonly = this.readonly;
      this._forward(swatch);
      if (this.checkerboard && !swatch.hasAttribute("checkerboard")) {
        swatch.checkerboard = true;
      }
      swatch.selected = swatch === chosen;
      /* The swatch names its own radio host from color / colorName and keeps it current. */
      swatch.setAttribute("role", "radio");
      swatch.setAttribute("aria-checked", swatch === chosen ? "true" : "false");
      swatch.tabIndex = i === activeIndex && !this.disabled ? 0 : -1;
    });
  }

  /** The one swatch that stands for the value: the one the user chose, else the first match. */
  private _chosenSwatch(swatches: VuColorSwatch[]): VuColorSwatch | undefined {
    const matches = swatches.filter((swatch) => this._matches(swatch));
    return (
      matches.find((swatch) => swatch === this._picked) ??
      matches.find((swatch) => !swatch.disabled) ??
      matches[0]
    );
  }

  private _matches(swatch: VuColorSwatch): boolean {
    if (!this.value) return false;
    const candidate = swatch.value || swatch.color;
    if (candidate === this.value) return true;
    /* Case / format-insensitive: `#FF0000`, `red` and `rgb(255 0 0)` are the same color. */
    const a = parseCssColor(candidate);
    const b = parseCssColor(this.value);
    if (!a || !b) return false;
    return (
      a.rgb.r === b.rgb.r &&
      a.rgb.g === b.rgb.g &&
      a.rgb.b === b.rgb.b &&
      Math.round(a.alpha * 1000) === Math.round(b.alpha * 1000)
    );
  }

  private _resolvedLabel(): string {
    return (
      this.label.trim() ||
      this._hostLabel.authored() ||
      this.externalLabelText() ||
      String(msg("Color palette", { desc: "Default label for the color swatch picker." }))
    );
  }

  private _applyA11y(): void {
    if (!this.hasAttribute("role")) this.setAttribute("role", "radiogroup");
    this._hostLabel.write(this._resolvedLabel());
    if (this.required) {
      this.setAttribute("aria-required", "true");
    } else {
      this.removeAttribute("aria-required");
    }
    if (this._validation.showError) {
      this.setAttribute("aria-invalid", "true");
      this.setAttribute("aria-describedby", this._validation.errorId);
    } else {
      this.removeAttribute("aria-invalid");
      this.removeAttribute("aria-describedby");
    }
    if (this.disabled) {
      this.setAttribute("aria-disabled", "true");
    } else {
      this.removeAttribute("aria-disabled");
    }
    if (this.readonly) {
      this.setAttribute("aria-readonly", "true");
    } else {
      this.removeAttribute("aria-readonly");
    }
  }

  private _onSelect = (event: Event): void => {
    event.stopPropagation();
    if (this.disabled || this.readonly) return;
    /* The clicked swatch itself: two swatches may share a color. */
    this._select(this.getSwatches().indexOf(event.target as VuColorSwatch), { focus: false });
  };

  private _select(index: number, { focus }: { focus: boolean }): void {
    const swatches = this.getSwatches();
    if (index < 0 || index >= swatches.length) return;
    const swatch = swatches[index];
    if (swatch.disabled || this.readonly) return;
    const candidate = swatch.value || swatch.color;
    const previous = this.value;
    if (!focus) this._glideRing(swatches, swatch);
    this.value = candidate;
    this._picked = swatch;
    this._syncChildren();
    if (focus) swatch.focus();
    if (candidate !== previous) {
      this.dispatchEvent(
        new CustomEvent<VuColorSwatchPickerChangeDetail>("vu-change", {
          detail: this._changeDetail(swatch, index),
          bubbles: true,
          composed: true,
        }),
      );
      this._validation.validateNow(this._fieldValidators(), {
        syncValidity: () => this.syncValidity(),
      });
    }
  }

  /** Sends the selected ring from the old swatch to `next`; their own rings wait until it lands. */
  private _glideRing(swatches: VuColorSwatch[], next: VuColorSwatch): void {
    const old = swatches.find((s) => s.selected && s !== next);
    /* Layout size around the live centre: the pressed swatch is still scaled down. */
    const [from, to] = [old, next].map((s) => {
      const el = s?.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
      const r = el?.getBoundingClientRect();
      if (!el || !r) return undefined;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      return new DOMRect(r.x + (r.width - w) / 2, r.y + (r.height - h) / 2, w, h);
    });
    if (!this._base || !old || !from?.width || !to) return;
    const land = () => swatches.forEach((s) => s.removeAttribute("data-ring-away"));
    land();
    this._base.style.setProperty("--gliding-ring-color", next.color);
    if (!glideMark(this._base, "gliding-ring", from, to, land)) return;
    old.setAttribute("data-ring-away", "");
    next.setAttribute("data-ring-away", "");
  }

  private _onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled || this.readonly) return;
    const swatches = this.getSwatches();
    if (!swatches.length) return;
    const currentIndex = Math.max(
      0,
      swatches.findIndex((s) => s.tabIndex === 0),
    );
    /* Next enabled swatch from `from` in `step` direction (wrapping); skips disabled ones. */
    const enabledFrom = (from: number, step: 1 | -1): number => {
      for (let offset = 0; offset < swatches.length; offset += 1) {
        const index = (from + step * offset + swatches.length * 2) % swatches.length;
        if (!swatches[index]?.disabled) return index;
      }
      return currentIndex;
    };
    const right = resolveIsRtl(this) ? -1 : 1;
    let nextIndex = currentIndex;
    let handled = true;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = enabledFrom(currentIndex + right, right);
        break;
      case "ArrowLeft":
        nextIndex = enabledFrom(currentIndex - right, right === 1 ? -1 : 1);
        break;
      case "ArrowDown":
        nextIndex = enabledFrom(currentIndex + 1, 1);
        break;
      case "ArrowUp":
        nextIndex = enabledFrom(currentIndex - 1, -1);
        break;
      case "Home":
        nextIndex = enabledFrom(0, 1);
        break;
      case "End":
        nextIndex = enabledFrom(swatches.length - 1, -1);
        break;
      case " ":
      case "Enter":
        this._select(currentIndex, { focus: true });
        break;
      default:
        handled = false;
    }
    if (!handled) return;
    event.preventDefault();
    if (nextIndex !== currentIndex) {
      this._select(nextIndex, { focus: true });
    }
  };

  override render() {
    return html`
      <div class="color-swatch-picker-field" part="field">
        <div
          part="base"
          class=${this.columns > 0 ? "" : "auto-columns"}
          @vu-select=${this._onSelect}
        >
          ${repeat(
            this._slotCount === 0 ? this.colors : [],
            (c) => c,
            (c) => html` <vu-color-swatch color=${c}></vu-color-swatch> `,
          )}
          <slot @slotchange=${this._onSlotChange}></slot>
        </div>
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "color-swatch-picker-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-color-swatch-picker": VuColorSwatchPicker;
  }
}
