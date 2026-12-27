import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuCheckpointRestoreDetail } from "./checkpoint.types.js";
import { checkpointStyles } from "./checkpoint.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { playMoment } from "../internals/utils/moment.js";
import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";

export type { VuCheckpointRestoreDetail } from "./checkpoint.types.js";

/**
 * @element vu-checkpoint
 * @summary A checkpoint component marking a point in an agent conversation the workspace can be restored to.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/checkpoint
 * @dependency vu-icon
 * @dependency vu-button
 * @property {string} value - Checkpoint id sent with `vu-restore`.
 * @property {string} label - Name. Default: localized "Checkpoint".
 * @property {string} time - When it was taken, as shown, e.g. "2:41 PM".
 * @property {string} detail - What it holds, e.g. "3 files changed".
 * @property {boolean} restorable - Shows Restore. Default: `true`.
 * @property {boolean} restored - The workspace was restored to this point. Default: `false`.
 * @property {boolean} confirm - Asks before restoring, since later changes are discarded. Default: `true`.
 * @property {boolean} undone - Later messages and changes were undone and can be brought back (redo). Default: `false`.
 * @fires {CustomEvent<VuCheckpointRestoreDetail>} vu-redo - Bring back what was undone after this point.
 * @fires {CustomEvent<VuCheckpointRestoreDetail>} vu-restore - Restore the workspace to this point.
 * @csspart base - The row.
 * @csspart marker - Icon, name, time and detail.
 * @csspart restore - Restore button.
 * @csspart confirm - Confirmation question and buttons.
 */
@customElement("vu-checkpoint")
@localized()
@withComponentPresets
export class VuCheckpoint extends LitElement {
  static override styles = checkpointStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-button": VuButton };

  /** Checkpoint id. */
  @property({ type: String }) value = "";
  /** Name. */
  @property({ type: String }) label = "";
  /** When it was taken. */
  @property({ type: String }) time = "";
  /** What it holds. */
  @property({ type: String }) detail = "";
  /** Shows Restore. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) restorable = true;
  /** Restored to this point. */
  @property({ type: Boolean, reflect: true }) restored = false;
  /** Undone, can be brought back. */
  @property({ type: Boolean, reflect: true }) undone = false;
  /** Asks before restoring. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) confirm = true;

  @state() private _asking = false;

  protected override updated(changed: PropertyValues<this>): void {
    if (this.restored && changed.get("restored") === false && !this.undone) this._playRestored();
  }

  /** The mark on the line turns back once, then the tick confirms. */
  private _playRestored() {
    const icon = this.renderRoot.querySelector<HTMLElement>('[part="marker"] vu-icon');
    const done = this.renderRoot.querySelector<HTMLElement>(".done");
    if (!icon || !done || !isExpressiveMotion(this)) return;
    const back = this.matches(":dir(rtl)") ? 360 : -360;
    playMoment(icon, [
      { transform: "none", easing: readMotionEasing(this, "snap") },
      { transform: `rotate(${back}deg)` },
    ]);
    done.style.setProperty("--tick-delay", `${readMotionDurationMs(this, "normal")}ms`);
    drawMark(done);
  }

  private _restore() {
    this._asking = false;
    this.dispatchEvent(
      new CustomEvent<VuCheckpointRestoreDetail>("vu-restore", {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async _ask() {
    if (!this.confirm) {
      this._restore();
      return;
    }
    this._asking = true;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>('[part="confirm"] vu-button')?.focus();
  }

  private async _cancel() {
    this._asking = false;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>('[part="restore"]')?.focus();
  }

  override render() {
    const name =
      this.label || msg("Checkpoint", { desc: "A saved point in an agent conversation." });
    let action: unknown = nothing;
    if (this.undone) {
      action = html`<span class="undone">
        <span
          >${msg("Later messages and changes were undone", { desc: "Checkpoint undone notice." })}</span
        >
        <button
          type="button"
          part="restore"
          @click=${() =>
            this.dispatchEvent(
              new CustomEvent<VuCheckpointRestoreDetail>("vu-redo", {
                detail: { value: this.value },
                bubbles: true,
                composed: true,
              }),
            )}
        >
          ${msg("Bring Back", { desc: "Redo what was undone after a checkpoint." })}
        </button>
      </span>`;
    } else if (this.restored) {
      action = html`<span class="done"
        >${renderDrawnMark("check", true)}${msg("Restored", {
          desc: "The workspace was restored to this checkpoint.",
        })}</span
      >`;
    } else if (this._asking) {
      action = html`<span
        part="confirm"
        role="group"
        aria-label=${msg("Confirm restore", { desc: "Restore confirmation group." })}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this._cancel()}
      >
        <span class="question"
          >${msg("Discard changes made after this point?", { desc: "Restore confirmation question." })}</span
        >
        <vu-button size="sm" variant="ghost" @click=${this._cancel}
          >${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}</vu-button
        >
        <vu-button size="sm" variant="soft" color="danger" @click=${this._restore}
          >${msg("Restore", { desc: "Restore to the checkpoint." })}</vu-button
        >
      </span>`;
    } else if (this.restorable) {
      action = html`<button type="button" part="restore" @click=${this._ask}>
        ${msg("Restore", { desc: "Restore to the checkpoint." })}
      </button>`;
    }
    return html`
      <div part="base">
        <span class="rule" aria-hidden="true"></span>
        <span part="marker">
          <vu-icon icon=${ICONS.checkpoint} aria-hidden="true"></vu-icon>
          <span class="name">${name}</span>
          ${this.time ? html`<span class="meta">${this.time}</span>` : nothing}
          ${this.detail ? html`<span class="meta">${this.detail}</span>` : nothing}
        </span>
        ${action}
        <span class="rule" aria-hidden="true"></span>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-checkpoint": VuCheckpoint;
  }
}
