import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { describeKey, parseShortcut, usesCommandKey } from "../internals/ai/shortcut.js";
import { HeldKeys, isKeyHeld } from "./internals/kbd-held-keys.js";
import type { VuKbdSize } from "./kbd.types.js";
import { kbdStyles } from "./kbd.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuKbdSize } from "./kbd.types.js";

/**
 * @element vu-kbd
 * @summary A keyboard shortcut component showing keys as key caps.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/kbd
 * @property {string} keys - Shortcut such as `mod+k`, `shift+enter` or a sequence `mod+k mod+s`. `mod` is ⌘ or Ctrl for the platform.
 * @property {VuKbdSize} size - Key cap density. Default: `"md"`.
 * @property {boolean} plain - Keys without caps (for use inside menu rows). Default: `false`.
 * @property {boolean} listen - A key cap dips while that key is held on the keyboard, in the whole page. Default: `false`.
 * @csspart base - Wrapper (also carries the spoken name).
 * @csspart key - One key cap.
 */
@customElement("vu-kbd")
@localized()
@withComponentPresets
export class VuKbd extends LitElement {
  static override styles = kbdStyles;

  /** Shortcut such as `mod+k`. */
  @property({ type: String }) keys = "";
  /** Key cap density. */
  @property({ type: String, reflect: true }) size: VuKbdSize = "md";
  /** Keys without caps. */
  @property({ type: Boolean, reflect: true }) plain = false;
  /** A key cap dips while that key is held on the keyboard. */
  @property({ type: Boolean, reflect: true }) listen = false;

  private readonly _heldKeys = new HeldKeys(() => this._showHeld());

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._heldKeys.listen(this.listen);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._heldKeys.listen(false);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("listen")) this._heldKeys.listen(this.listen);
    if (this.listen && changed.has("keys")) this._showHeld();
  }

  /** Straight on the caps: typing on the page must not render every shortcut on it. */
  private _showHeld(): void {
    const tokens = parseShortcut(this.keys).flat();
    this.renderRoot.querySelectorAll('[part="key"]').forEach((cap, i) => {
      cap.toggleAttribute("data-held", isKeyHeld(tokens[i]!, this._heldKeys.held));
    });
  }

  override render() {
    const commandKey = usesCommandKey();
    const chords = parseShortcut(this.keys).map((chord) =>
      chord.map((t) => describeKey(t, commandKey)),
    );
    if (!chords.length) return nothing;
    const spoken = chords.map((c) => c.map((k) => k.name).join(" ")).join(", ");
    return html`<kbd part="base"
      ><span class="visually-hidden">${spoken}</span>${chords.map(
        (chord, ci) =>
          html`${ci ? html`<span class="then" aria-hidden="true"> </span>` : nothing}${chord.map(
            (k, ki) =>
              html`${
                  this.plain && !commandKey && ki
                    ? html`<span class="plus" aria-hidden="true">+</span>`
                    : nothing
                }<kbd part="key" class=${k.text ? "key text" : "key"} aria-hidden="true"
                  >${k.text ? k.glyph : `${k.glyph}\uFE0E`}</kbd
                >`,
          )}`,
      )}</kbd
    >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-kbd": VuKbd;
  }
}
