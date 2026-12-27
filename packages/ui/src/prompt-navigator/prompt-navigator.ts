import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import type { VuNavigatorPrompt, VuPromptNavigateDetail } from "./prompt-navigator.types.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { promptNavigatorStyles } from "./prompt-navigator.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuNavigatorPrompt, VuPromptNavigateDetail } from "./prompt-navigator.types.js";

/**
 * @element vu-prompt-navigator
 * @summary A prompt navigator for long chats: step to the previous or next prompt you sent, or pick one from a list.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/prompt-navigator
 * @dependency vu-icon
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @property {VuNavigatorPrompt[]} prompts - The user's prompts, oldest first.
 * @property {string} value - Prompt in view (the host updates it while scrolling). Default: the last.
 * @fires {CustomEvent<VuPromptNavigateDetail>} vu-navigate - Scroll to this prompt.
 * @csspart base - The control.
 */
@customElement("vu-prompt-navigator")
@localized()
@withComponentPresets
export class VuPromptNavigator extends LitElement {
  static override styles = promptNavigatorStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
  };

  /** Prompts, oldest first. */
  @property({ attribute: false }) prompts: VuNavigatorPrompt[] = [];
  /** Prompt in view. */
  @property({ type: String }) value = "";

  private readonly _roll = new RollingText(this);

  private get _index(): number {
    const i = this.prompts.findIndex((p) => p.id === this.value);
    return i < 0 ? this.prompts.length - 1 : i;
  }

  private _go(i: number) {
    const p = this.prompts[i];
    if (!p) return;
    this.value = p.id;
    this.dispatchEvent(
      new CustomEvent<VuPromptNavigateDetail>("vu-navigate", {
        detail: { id: p.id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const n = this.prompts.length;
    if (!n) return html``;
    const i = this._index;
    const position = `${i + 1} / ${n}`;
    const digits = this._roll.render(position, i);
    const prev = msg("Previous Prompt", { desc: "Jump to the previous prompt." });
    const next = msg("Next Prompt", { desc: "Jump to the next prompt." });
    return html`
      <div
        part="base"
        role="group"
        aria-label=${msg("Your prompts", { desc: "Prompt navigator name." })}
      >
        <button
          type="button"
          class="step"
          aria-label=${prev}
          title=${prev}
          ?disabled=${i <= 0}
          @click=${() => this._go(i - 1)}
        >
          <vu-icon icon=${ICONS.chevronUp} aria-hidden="true"></vu-icon>
        </button>
        <vu-dropdown
          size="sm"
          width="20rem"
          placement="top"
          .value=${this.prompts[i]?.id ?? ""}
          @vu-select=${(e: CustomEvent<{ value: string }>) => {
            e.stopPropagation();
            this._go(this.prompts.findIndex((p) => p.id === e.detail.value));
          }}
        >
          <button
            slot="trigger"
            type="button"
            class="position"
            aria-label=${msg(str`Prompt ${i + 1} of ${n}. Show all prompts`, { desc: "Prompt navigator list button." })}
          >
            <span ?data-rolling=${this._roll.active}>${digits}${position}</span>
          </button>
          ${this.prompts.map(
            (p, k) =>
              html`<vu-dropdown-item
                kind="radio"
                value=${p.id}
                label=${p.text.length > 80 ? `${p.text.slice(0, 79)}…` : p.text}
                ?checked=${k === i}
              ></vu-dropdown-item>`,
          )}
        </vu-dropdown>
        <button
          type="button"
          class="step"
          aria-label=${next}
          title=${next}
          ?disabled=${i >= n - 1}
          @click=${() => this._go(i + 1)}
        >
          <vu-icon icon=${ICONS.chevronDown} aria-hidden="true"></vu-icon>
        </button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-prompt-navigator": VuPromptNavigator;
  }
}
