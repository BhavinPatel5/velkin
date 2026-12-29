import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuIcon } from "../icon/icon.js";
import { VuKbd } from "../kbd/kbd.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { matchesShortcut } from "../internals/ai/shortcut.js";
import type { VuModeChangeDetail, VuModeOption } from "./mode-picker.types.js";
import { modePickerStyles } from "./mode-picker.style.js";
import { LabelSwap } from "../internals/controllers/label-swap.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuModeChangeDetail, VuModeOption, VuModeTone } from "./mode-picker.types.js";

/**
 * @element vu-mode-picker
 * @summary A mode picker for how an agent works (ask first, plan, act on its own), shown in the composer toolbar.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/mode-picker
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-icon
 * @dependency vu-kbd
 * @property {VuModeOption[]} modes - Modes in cycle order; `tone` tints the trigger so a risky mode stays visible.
 * @property {string} value - Current mode. Default: the first mode.
 * @property {string} hotkey - Shortcut that moves to the next mode while focus is inside `hotkeyScope` (or anywhere when it is empty), e.g. `"shift+tab"`. Default: `""`.
 * @property {string} hotkeyScope - CSS selector of the area the hotkey works in, matched with `closest()` from the focused element. Default: `""`.
 * @property {string} label - Accessible name prefix. Default: localized "Mode".
 * @property {boolean} disabled - Blocks the picker. Default: `false`.
 * @fires {CustomEvent<VuModeChangeDetail>} vu-change - The mode changed.
 * @csspart trigger - The trigger button.
 */
@customElement("vu-mode-picker")
@localized()
@withComponentPresets
export class VuModePicker extends LitElement {
  static override styles = modePickerStyles;
  static dependencies = {
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-icon": VuIcon,
    "vu-kbd": VuKbd,
  };

  /** Modes. */
  @property({ attribute: false }) modes: VuModeOption[] = [];
  /** Current mode. */
  @property({ type: String }) value = "";
  /** Next-mode shortcut. */
  @property({ type: String }) hotkey = "";
  /** Area the hotkey works in. */
  @property({ type: String }) hotkeyScope = "";
  /** Accessible name prefix. */
  @property({ type: String }) label = "";
  /** Blocks the picker. */
  @property({ type: Boolean }) disabled = false;

  private readonly _swap = new LabelSwap(this);

  get current(): VuModeOption | undefined {
    return this.modes.find((m) => m.value === this.value) ?? this.modes[0];
  }

  /** Moves to the next mode (wrapping), as the hotkey does. */
  next() {
    if (!this.modes.length || this.disabled) return;
    const i = this.modes.findIndex((m) => m.value === this.current?.value);
    this._set(this.modes[(i + 1) % this.modes.length]!.value);
  }

  private _set(value: string) {
    if (value === this.current?.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent<VuModeChangeDetail>("vu-change", {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onKey = (e: KeyboardEvent) => {
    if (!this.hotkey || !matchesShortcut(e, this.hotkey)) return;
    if (this.hotkeyScope) {
      const target = e.composedPath()[0];
      const scope = this.hotkeyScope;
      const inScope = e.composedPath().some((n) => n instanceof Element && n.matches(scope));
      if (!(target instanceof Element) || !inScope) return;
    }
    e.preventDefault();
    this.next();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("keydown", this._onKey, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this._onKey, true);
  }

  override render() {
    const current = this.current;
    const name = this.label.trim() || msg("Mode", { desc: "Agent mode picker name." });
    return html`
      <vu-dropdown
        size="sm"
        width="18rem"
        placement="top"
        .value=${current?.value ?? ""}
        ?disabled=${this.disabled || !this.modes.length}
        @vu-select=${(e: Event) => {
          e.stopPropagation();
          const { value } = (e as CustomEvent<{ value: string }>).detail;
          if (value !== this.current?.value) this._swap.capture();
          this._set(value);
        }}
      >
        <vu-button
          slot="trigger"
          part="trigger"
          class="tone-${current?.tone ?? "default"}"
          variant="ghost"
          size="sm"
          radius="full"
          label=${current ? `${name}: ${current.label}` : name}
          ?disabled=${this.disabled || !this.modes.length}
        >
          ${
            current?.icon
              ? html`<vu-icon
                  slot="start"
                  ?animated=${this._swap.active}
                  icon=${current.icon}
                  aria-hidden="true"
                ></vu-icon>`
              : nothing
          }
          <span class="label-swap"
            ><span class="trigger-label">${current?.label ?? name}</span></span
          >
          <vu-icon
            slot="end"
            class="chevron"
            icon=${ICONS.selectChevron}
            aria-hidden="true"
          ></vu-icon>
        </vu-button>
        ${this.modes.map(
          (m) =>
            html`<vu-dropdown-item
              kind="radio"
              value=${m.value}
              label=${m.label}
              hint=${m.description ?? ""}
              startIcon=${m.icon ?? ""}
              ?checked=${m.value === current?.value}
            ></vu-dropdown-item>`,
        )}
        ${
          this.hotkey
            ? html`<div class="footer" role="presentation">
                <vu-kbd size="sm" keys=${this.hotkey}></vu-kbd>
                <span>${msg("to switch modes", { desc: "Mode picker hotkey hint." })}</span>
              </div>`
            : nothing
        }
      </vu-dropdown>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-mode-picker": VuModePicker;
  }
}
