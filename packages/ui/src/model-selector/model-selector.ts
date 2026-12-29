import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import type {
  VuModelCapability,
  VuModelEffort,
  VuModelOption,
  VuModelSelectorChangeDetail,
  VuModelSelectorSize,
} from "./model-selector.types.js";
import { modelSelectorStyles } from "./model-selector.style.js";
import { LabelSwap } from "../internals/controllers/label-swap.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuModelCapability,
  VuModelEffort,
  VuModelOption,
  VuModelSelectorChangeDetail,
  VuModelSelectorSize,
} from "./model-selector.types.js";

/**
 * @element vu-model-selector
 * @summary A model selector component for choosing an AI model and its effort level.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/model-selector
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-icon
 * @property {VuModelOption[]} models - Models to list; `group` adds section headings, `efforts` adds the effort picker, `context` and `capabilities` show in each row.
 * @property {string} value - Selected model `value`. Default: first enabled model.
 * @property {string} effort - Selected effort `value` for the current model.
 * @property {string} label - Accessible name prefix for the model trigger. Default: localized "Model".
 * @property {string} effortLabel - Accessible name prefix for the effort trigger. Default: localized "Effort".
 * @property {VuModelSelectorSize} size - Trigger density. Default: `"sm"`.
 * @property {boolean} disabled - Blocks both pickers. Default: `false`.
 * @fires {CustomEvent<VuModelSelectorChangeDetail>} vu-change - A model was picked.
 * @fires {CustomEvent<VuModelSelectorChangeDetail>} vu-effort-change - An effort level was picked (also when a model change resets it).
 * @csspart model-trigger - Model pop-up button.
 * @csspart effort-trigger - Effort pop-up button.
 */
@customElement("vu-model-selector")
@localized()
@withComponentPresets
export class VuModelSelector extends LitElement {
  static override styles = modelSelectorStyles;
  static dependencies = {
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-icon": VuIcon,
  };

  /** Models to list. */
  @property({ attribute: false }) models: VuModelOption[] = [];
  /** Selected model `value`. */
  @property({ type: String, reflect: true }) value = "";
  /** Selected effort `value`. */
  @property({ type: String, reflect: true }) effort = "";
  /** Accessible name prefix for the model trigger. */
  @property({ type: String }) label = "";
  /** Accessible name prefix for the effort trigger. */
  @property({ type: String }) effortLabel = "";
  /** Trigger density. */
  @property({ type: String, reflect: true }) size: VuModelSelectorSize = "sm";
  /** Blocks both pickers. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  private readonly _swap = new LabelSwap(this);

  /** The selected model, falling back to the first enabled one. */
  get current(): VuModelOption | undefined {
    return (
      this.models.find((m) => m.value === this.value && !m.disabled) ??
      this.models.find((m) => !m.disabled)
    );
  }

  private _efforts(model = this.current): VuModelEffort[] {
    return model?.efforts && model.efforts.length >= 2 ? model.efforts : [];
  }

  private _currentEffort(): VuModelEffort | undefined {
    const list = this._efforts();
    const model = this.current;
    return (
      list.find((e) => e.value === this.effort) ??
      list.find((e) => e.value === model?.defaultEffort) ??
      list[0]
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("models") && !changed.has("value")) return;
    /* Keep `effort` valid for the current model without firing on first render. */
    const list = this._efforts();
    if (list.length && !list.some((e) => e.value === this.effort)) {
      this.effort = this._currentEffort()?.value ?? "";
    }
  }

  private _emit(type: "vu-change" | "vu-effort-change", value: string) {
    this.dispatchEvent(
      new CustomEvent<VuModelSelectorChangeDetail>(type, {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onModelSelect = (e: Event) => {
    const value = (e as CustomEvent<{ value: string }>).detail.value;
    e.stopPropagation();
    const model = this.models.find((m) => m.value === value);
    if (!model || model.disabled || value === this.current?.value) return;
    this._swap.capture();
    this.value = value;
    this._emit("vu-change", value);
    const list = this._efforts(model);
    if (list.length && !list.some((x) => x.value === this.effort)) {
      this.effort = (list.find((x) => x.value === model.defaultEffort) ?? list[0]!).value;
      this._emit("vu-effort-change", this.effort);
    }
  };

  private _onEffortSelect = (e: Event) => {
    const value = (e as CustomEvent<{ value: string }>).detail.value;
    e.stopPropagation();
    if (value === this.effort) return;
    this._swap.capture();
    this.effort = value;
    this._emit("vu-effort-change", value);
  };

  /** Description, then context size and capabilities: "Careful reasoning · 200K · Tools · Vision". */
  private _hint(m: VuModelOption): string {
    const names: Record<VuModelCapability, string> = {
      tools: msg("Tools", { desc: "Model capability: can call tools." }),
      vision: msg("Vision", { desc: "Model capability: reads images." }),
      reasoning: msg("Reasoning", { desc: "Model capability: thinks before answering." }),
    };
    return [m.description, m.context, ...(m.capabilities ?? []).map((c) => names[c])]
      .filter(Boolean)
      .join(" · ");
  }

  private _renderItems() {
    const current = this.current;
    let lastGroup: string | undefined;
    return this.models.map((m) => {
      const heading =
        m.group && m.group !== lastGroup
          ? html`<div class="group-label" role="presentation">${m.group}</div>`
          : nothing;
      lastGroup = m.group;
      return html`${heading}<vu-dropdown-item
          kind="radio"
          value=${m.value}
          label=${m.label}
          hint=${this._hint(m)}
          badge=${m.badge ?? ""}
          ?checked=${m.value === current?.value}
          ?disabled=${!!m.disabled}
        ></vu-dropdown-item>`;
    });
  }

  override render() {
    const current = this.current;
    const effort = this._currentEffort();
    const modelName = this.label.trim() || msg("Model", { desc: "Model selector name." });
    const effortName =
      this.effortLabel.trim() || msg("Effort", { desc: "Reasoning effort picker name." });
    return html`
      <vu-dropdown
        size=${this.size}
        width="18rem"
        placement="top"
        .value=${current?.value ?? ""}
        ?disabled=${this.disabled || !this.models.length}
        @vu-select=${this._onModelSelect}
      >
        <vu-button
          slot="trigger"
          part="model-trigger"
          variant="ghost"
          size=${this.size}
          radius="full"
          label=${current ? `${modelName}: ${current.label}` : modelName}
          ?disabled=${this.disabled || !this.models.length}
        >
          <span class="label-swap"
            ><span class="trigger-label">${current?.label ?? modelName}</span></span
          >
          <vu-icon
            slot="end"
            class="chevron"
            icon=${ICONS.selectChevron}
            aria-hidden="true"
          ></vu-icon>
        </vu-button>
        ${this._renderItems()}
      </vu-dropdown>
      ${
        effort
          ? html`<vu-dropdown
              size=${this.size}
              placement="top"
              .value=${effort.value}
              ?disabled=${this.disabled}
              @vu-select=${this._onEffortSelect}
            >
              <vu-button
                slot="trigger"
                part="effort-trigger"
                variant="ghost"
                size=${this.size}
                radius="full"
                label=${`${effortName}: ${effort.label}`}
                ?disabled=${this.disabled}
              >
                <span class="label-swap"
                  ><span class="trigger-label effort-label">${effort.label}</span></span
                >
                <vu-icon
                  slot="end"
                  class="chevron"
                  icon=${ICONS.selectChevron}
                  aria-hidden="true"
                ></vu-icon>
              </vu-button>
              ${this._efforts().map(
                (x) =>
                  html`<vu-dropdown-item
                    kind="radio"
                    value=${x.value}
                    label=${x.label}
                    ?checked=${x.value === effort.value}
                  ></vu-dropdown-item>`,
              )}
            </vu-dropdown>`
          : nothing
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-model-selector": VuModelSelector;
  }
}
