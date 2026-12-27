import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type {
  VuPlanReviewStatus,
  VuPlanReviseDetail,
  VuPlanStep,
  VuPlanStepsDetail,
} from "./plan-review.types.js";
import { planReviewStyles } from "./plan-review.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";

export type {
  VuPlanReviewStatus,
  VuPlanReviseDetail,
  VuPlanStep,
  VuPlanStepsDetail,
} from "./plan-review.types.js";

let keySeq = 0;
type Row = VuPlanStep & { _key: number };

const sameStep = (row: Row, step: VuPlanStep) =>
  row.id === step.id && row.title === step.title && row.detail === step.detail;

/** Rows for `steps` that keep the keys of the rows they continue, so their inputs keep focus. */
function toRows(steps: VuPlanStep[], old: Row[]): Row[] {
  const free = new Set(old);
  const take = (row: Row | undefined) => (row && free.delete(row) ? row : undefined);
  const matches = steps.map((step, i) => {
    const at = old[i];
    return take(at && sameStep(at, step) ? at : undefined);
  });
  return steps.map((step, i) => {
    const at = old[i];
    const match =
      matches[i] ??
      take([...free].find((row) => (step.id != null ? row.id === step.id : sameStep(row, step)))) ??
      /* Reworded by the app (trimmed, for example) but still in the same place. */
      take(at && at.id === step.id && old.length === steps.length ? at : undefined);
    return { ...step, _key: match?._key ?? ++keySeq };
  });
}

/**
 * @element vu-plan-review
 * @summary A plan review card where the user approves, edits or asks for changes to an agent's plan before it runs.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/plan-review
 * @dependency vu-icon
 * @dependency vu-button
 * @property {string} heading - Plan title. Default: localized "Plan".
 * @property {VuPlanStep[]} steps - Steps in order.
 * @property {VuPlanReviewStatus} status - `proposed` (actions shown), `approved`, `revising` (waiting for a new plan) or `rejected`. Default: `"proposed"`.
 * @property {boolean} editable - Lets the user reword, remove, reorder and add steps before approving. Default: `true`.
 * @fires {CustomEvent<VuPlanStepsDetail>} vu-approve - Approved, with the steps as edited.
 * @fires {CustomEvent<VuPlanReviseDetail>} vu-revise - Changes requested.
 * @fires {CustomEvent<VuPlanStepsDetail>} vu-change - The steps were edited.
 * @csspart base - The card.
 * @csspart header - Title row.
 * @csspart step - One step.
 * @csspart feedback - Request-changes field.
 * @csspart actions - Button row.
 */
@customElement("vu-plan-review")
@localized()
@withComponentPresets
export class VuPlanReview extends LitElement {
  static override styles = planReviewStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-button": VuButton };

  /** Plan title. */
  @property({ type: String }) heading = "";
  /** Steps in order. */
  @property({ attribute: false })
  get steps(): VuPlanStep[] {
    return this._rows.map(({ _key: _k, ...s }) => s);
  }
  set steps(value: VuPlanStep[]) {
    const old = this.steps;
    this._rows = toRows(value ?? [], this._rows);
    this.requestUpdate("steps", old);
  }
  /** Plan state. */
  @property({ type: String, reflect: true }) status: VuPlanReviewStatus = "proposed";
  /** User can edit the steps. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) editable = true;

  @state() private _rows: Row[] = [];
  @state() private _editing = false;
  @state() private _asking = false;
  @state() private _feedback = "";
  /** Just approved: the buttons stay until their row has folded away. */
  @state() private _folding = false;

  protected override willUpdate(changed: PropertyValues): void {
    /* Only a proposed plan can be changed, whoever moved it on. */
    if (changed.has("status") && this.status !== "proposed") {
      this._editing = false;
      this._asking = false;
    }
    if (changed.has("editable") && !this.editable) this._editing = false;
    if (changed.has("status")) {
      this._folding =
        this.status === "approved" &&
        changed.get("status") === "proposed" &&
        isExpressiveMotion(this);
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("status") && this._folding) drawMark(this.renderRoot);
  }

  private _onFolded = (e: TransitionEvent) => {
    if (e.target === e.currentTarget && e.propertyName === "grid-template-rows") {
      this._folding = false;
    }
  };

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _changed() {
    this._rows = [...this._rows];
    this._emit<VuPlanStepsDetail>("vu-change", { steps: this.steps });
  }

  private _move(i: number, by: number) {
    const j = i + by;
    if (j < 0 || j >= this._rows.length) return;
    const rows = [...this._rows];
    [rows[i], rows[j]] = [rows[j]!, rows[i]!];
    this._rows = rows;
    this._emit<VuPlanStepsDetail>("vu-change", { steps: this.steps });
    /* At either end the pressed direction is disabled: focus the opposite button. */
    const [same, opposite] = by < 0 ? [".up", ".down"] : [".down", ".up"];
    this._focusStep(j, `${same}:not([disabled])`, opposite);
  }

  private _remove(i: number) {
    this._rows = this._rows.filter((_, k) => k !== i);
    this._changed();
    this._focusStep(Math.min(i, this._rows.length - 1), ".remove");
  }

  /** Focuses the first control that exists in step `i`, or Add Step when no step is left. */
  private _focusStep(i: number, ...selectors: string[]) {
    void this.updateComplete.then(() => {
      const step = this.renderRoot.querySelectorAll('[part="step"]')[i];
      const target = selectors.map((s) => step?.querySelector<HTMLElement>(s)).find(Boolean);
      (target ?? this.renderRoot.querySelector<HTMLElement>(".add"))?.focus();
    });
  }

  private _cancelFeedback() {
    this._asking = false;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>(".request")?.focus(),
    );
  }

  private async _add() {
    this._rows = [...this._rows, { title: "", _key: ++keySeq }];
    await this.updateComplete;
    const inputs = this.renderRoot.querySelectorAll<HTMLInputElement>(".step-input");
    inputs[inputs.length - 1]?.focus();
  }

  private _approve() {
    this._editing = false;
    this._rows = this._rows.filter((r) => r.title.trim());
    this.status = "approved";
    this._emit<VuPlanStepsDetail>("vu-approve", { steps: this.steps });
  }

  private _send() {
    const feedback = this._feedback.trim();
    if (!feedback) return;
    this._asking = false;
    this._editing = false;
    this._feedback = "";
    this.status = "revising";
    this._emit<VuPlanReviseDetail>("vu-revise", { feedback, steps: this.steps });
  }

  private _iconButton(
    cls: string,
    icon: string,
    name: string,
    onClick: () => void,
    disabled = false,
  ) {
    return html`<button
      type="button"
      class="icon-btn ${cls}"
      aria-label=${name}
      title=${name}
      ?disabled=${disabled}
      @click=${onClick}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  private _renderStep(row: Row, i: number) {
    const n = i + 1;
    if (this._editing) {
      const last = this._rows.length - 1;
      return html`<li part="step" class="editing">
        <span class="num" aria-hidden="true">${n}</span>
        <input
          class="step-input"
          type="text"
          aria-label=${msg(str`Step ${n}`, { desc: "Fallback label for a step without a custom title." })}
          .value=${row.title}
          @input=${(e: Event) => {
            row.title = (e.target as HTMLInputElement).value;
            this._changed();
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === "Enter" && !isComposingKey(e)) {
              e.preventDefault();
              void this._add();
            }
          }}
        />
        ${this._iconButton("up", ICONS.chevronUp, msg(str`Move Step ${n} Up`, { desc: "Reorder a plan step." }), () => this._move(i, -1), i === 0)}
        ${this._iconButton("down", ICONS.chevronDown, msg(str`Move Step ${n} Down`, { desc: "Reorder a plan step." }), () => this._move(i, 1), i === last)}
        ${this._iconButton("remove", ICONS.trash, msg(str`Remove Step ${n}`, { desc: "Delete a plan step." }), () => this._remove(i))}
      </li>`;
    }
    return html`<li part="step">
      <span class="num" aria-hidden="true">${n}</span>
      <div class="step-text">
        <span class="title">${row.title}</span>
        ${row.detail ? html`<span class="detail">${row.detail}</span>` : nothing}
      </div>
    </li>`;
  }

  private _statusChip() {
    switch (this.status) {
      case "approved":
        return html`<span class="chip ok"
          >${renderDrawnMark("check", true)}${msg("Approved", {
            desc: "Plan state.",
          })}</span
        >`;
      case "revising":
        return html`<span class="chip"
          >${msg("Revising", { desc: "Plan state: agent is rewriting it." })}</span
        >`;
      case "rejected":
        return html`<span class="chip">${msg("Declined", { desc: "Plan state." })}</span>`;
      default:
        return nothing;
    }
  }

  private _actions() {
    if (this.status !== "proposed" && !this._folding) return nothing;
    if (this._asking) {
      return html`<div class="feedback-row">
        <textarea
          part="feedback"
          rows="2"
          aria-label=${msg("What should change?", { desc: "Plan feedback field." })}
          placeholder=${msg("What should change?", { desc: "Plan feedback field." })}
          .value=${this._feedback}
          @input=${(e: Event) => (this._feedback = (e.target as HTMLTextAreaElement).value)}
          @keydown=${(e: KeyboardEvent) => {
            if (isComposingKey(e)) return;
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              this._send();
            } else if (e.key === "Escape") {
              this._cancelFeedback();
            }
          }}
        ></textarea>
        <div part="actions">
          <vu-button size="sm" variant="ghost" @click=${this._cancelFeedback}
            >${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}</vu-button
          >
          <vu-button
            size="sm"
            color="primary"
            ?disabled=${!this._feedback.trim()}
            @click=${this._send}
            >${msg("Send", { desc: "Send plan feedback." })}</vu-button
          >
        </div>
      </div>`;
    }
    return html`<div part="actions">
      ${
        this.editable
          ? html`<vu-button
              size="sm"
              variant="ghost"
              class="lead-action"
              @click=${() => (this._editing = !this._editing)}
              >${
                this._editing
                  ? msg("Done Editing", { desc: "Leave plan edit mode." })
                  : msg("Edit", { desc: "Edit the plan steps." })
              }</vu-button
            >`
          : nothing
      }
      <vu-button
        size="sm"
        variant="soft"
        class="request"
        @click=${async () => {
          this._asking = true;
          await this.updateComplete;
          this.renderRoot.querySelector<HTMLTextAreaElement>('[part="feedback"]')?.focus();
        }}
        >${msg("Request Changes", { desc: "Ask the agent to change the plan." })}</vu-button
      >
      <vu-button
        size="sm"
        color="primary"
        ?disabled=${!this._rows.some((r) => r.title.trim())}
        @click=${this._approve}
        >${msg("Approve Plan", { desc: "Let the agent run the plan." })}</vu-button
      >
    </div>`;
  }

  override render() {
    const title = this.heading || msg("Plan", { desc: "Agent plan heading." });
    const count = this._rows.length;
    return html`
      <section part="base" aria-label=${title}>
        <div part="header">
          <vu-icon class="lead" icon=${ICONS.plan} aria-hidden="true"></vu-icon>
          <span class="heading">${title}</span>
          <span class="count"
            >${
              count === 1
                ? msg("1 step", { desc: "Plan step count." })
                : msg(str`${count} steps`, { desc: "Plan step count." })
            }</span
          >
          ${this._statusChip()}
        </div>
        <ol class="steps">
          ${repeat(
            this._rows,
            (r) => r._key,
            (r, i) => this._renderStep(r, i),
          )}
        </ol>
        ${
          this._editing && this.status === "proposed"
            ? html`<button type="button" class="add" @click=${this._add}>
                <vu-icon icon=${ICONS.increment} aria-hidden="true"></vu-icon>${msg("Add Step", {
                  desc: "Add a plan step.",
                })}
              </button>`
            : nothing
        }
        <div
          class="fold"
          ?data-visible=${this.status === "proposed"}
          ?inert=${this._folding}
          @transitionend=${this._onFolded}
        >
          <div>${this._actions()}</div>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-plan-review": VuPlanReview;
  }
}
