import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { keyed } from "lit/directives/keyed.js";
import { when } from "lit/directives/when.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type {
  VuChatQuestionAnswerDetail,
  VuChatQuestionAnswers,
  VuChatQuestionChangeDetail,
  VuChatQuestionCompleteDetail,
  VuChatQuestionItem,
  VuChatQuestionOption,
  VuChatQuestionStatus,
  VuChatQuestionStepDetail,
} from "./chat-question.types.js";
import { chatQuestionStyles } from "./chat-question.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { renderDrawnMark } from "../internals/styles/drawn-mark.css.js";

export type {
  VuChatQuestionAnswerDetail,
  VuChatQuestionAnswers,
  VuChatQuestionChangeDetail,
  VuChatQuestionCompleteDetail,
  VuChatQuestionItem,
  VuChatQuestionOption,
  VuChatQuestionStatus,
  VuChatQuestionStepDetail,
} from "./chat-question.types.js";

const OTHER = "\u0000other";

/** What the user picked for one question, and the text typed under "Other". */
type Draft = { picked: ReadonlySet<string>; other: string };
const NO_DRAFT: Draft = { picked: new Set(), other: "" };

/** A question with the card's defaults filled in. */
type Resolved = Required<VuChatQuestionItem>;

let seq = 0;

/**
 * @element vu-chat-question
 * @summary A question card in which an agent asks one or several questions, with an optional free answer.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-question
 * @dependency vu-icon
 * @dependency vu-button
 *
 * @uiVModel answers vu-change detail=answers
 * @uiVModel step vu-step-change detail=step
 *
 * @property {string} question - The question.
 * @property {string} detail - Context under the question.
 * @property {VuChatQuestionOption[]} options - Choices; number keys 1–9 pick them.
 * @property {boolean} multiple - Several choices may be picked. Default: `false`.
 * @property {boolean} allowOther - Adds "Other" with a text field. Default: `true`.
 * @property {boolean} skippable - Shows Skip. Default: `true`.
 * @property {VuChatQuestionStatus} status - `open`, `answered` (shows the answer) or `skipped`. Default: `"open"`.
 * @property {string[]} answer - Values shown once answered (set by the host, or kept from the submit).
 * @property {VuChatQuestionItem[]} questions - Several questions, shown one at a time; replaces `question`, `detail` and `options`. `multiple`, `allowOther` and `skippable` stay the defaults for each.
 * @property {VuChatQuestionAnswers} answers - Answers by question id (with `questions`). Set it to restore a card; the user's picks are written back to it.
 * @property {number | undefined} step - 0-based index of the shown question when controlled; omit for uncontrolled mode.
 * @property {boolean} closable - Shows a dismiss button. The host removes the card on `vu-close`. Default: `false`.
 * @property {string} closeLabel - Accessible name for the dismiss button; empty uses the locale catalog.
 * @fires {CustomEvent<VuChatQuestionAnswerDetail>} vu-answer - The user answered (single question).
 * @fires {CustomEvent<void>} vu-skip - The user skipped (single question).
 * @fires {CustomEvent<VuChatQuestionChangeDetail>} vu-change - An answer changed, before the card is submitted (with `questions`).
 * @fires {CustomEvent<VuChatQuestionStepDetail>} vu-step-change - The user moved to another question.
 * @fires {CustomEvent<VuChatQuestionCompleteDetail>} vu-complete - The last question was submitted or skipped (with `questions`).
 * @fires {CustomEvent<void>} vu-close - The dismiss button was pressed.
 * @csspart base - The card.
 * @csspart question - Question text.
 * @csspart option - One choice row.
 * @csspart other - The free-answer field.
 * @csspart progress - Dots, "2 of 3" and the skipped count.
 * @csspart step - One dot; press it to show that question.
 * @csspart actions - Skip / Submit row.
 */
@customElement("vu-chat-question")
@localized()
@withComponentPresets
export class VuChatQuestion extends LitElement {
  static override styles = chatQuestionStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-button": VuButton };

  /** The question. */
  @property({ type: String }) question = "";
  /** Context under the question. */
  @property({ type: String }) detail = "";
  /** Choices. */
  @property({ attribute: false }) options: VuChatQuestionOption[] = [];
  /** Several choices may be picked. */
  @property({ type: Boolean, reflect: true }) multiple = false;
  /** Adds "Other". */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) allowOther = true;
  /** Shows Skip. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) skippable = true;
  /** Question state. */
  @property({ type: String, reflect: true }) status: VuChatQuestionStatus = "open";
  /** Answer shown once answered. */
  @property({ attribute: false }) answer: string[] = [];

  /** Several questions, one at a time. */
  @property({ attribute: false }) questions: VuChatQuestionItem[] = [];
  /** Answers by question id. */
  @property({ attribute: false }) answers: VuChatQuestionAnswers = {};
  /** Shown question when controlled. */
  @property({ type: Number }) step: number | undefined = undefined;
  /** Shows a dismiss button. */
  @property({ type: Boolean, reflect: true }) closable = false;
  /** Accessible name for the dismiss button. */
  @property({ type: String }) closeLabel = "";

  /* Keyed by question id; a single question uses "". */
  @state() private _drafts: ReadonlyMap<string, Draft> = new Map();
  @state() private _step = 0;
  /* The shown question changed after the first render: play the enter motion. */
  private _moved = false;
  private _back = false;
  /* The last pick came from the keyboard: it shows at once. */
  private _byKey = false;
  /* Say the new question aloud. Off when focus moves into it, which already reads it. */
  private _announce = false;
  /* Question to focus once it is rendered. */
  private _focusStep: number | null = null;
  /* The card was finished with focus inside it. */
  private _focusDone = false;
  private _renderedStep = 0;
  /* The last `answers` written here, to tell it from one set by the host. */
  private _ownAnswers: VuChatQuestionAnswers | null = null;
  private _id = `q${++seq}`;

  private get _several(): boolean {
    return this.questions.length > 0;
  }

  private get _items(): Resolved[] {
    if (this._several) return this.questions.map((q) => this._resolve(q));
    const { question, detail, options } = this;
    return [this._resolve({ id: "", question, detail, options })];
  }

  private _resolve(q: VuChatQuestionItem): Resolved {
    return {
      id: q.id,
      question: q.question,
      detail: q.detail ?? "",
      options: q.options ?? [],
      multiple: q.multiple ?? this.multiple,
      allowOther: q.allowOther ?? this.allowOther,
      skippable: q.skippable ?? this.skippable,
    };
  }

  /** Index of the shown question. */
  private get _index(): number {
    const step = Math.trunc(this.step ?? this._step) || 0;
    return Math.min(Math.max(step, 0), Math.max(this.questions.length - 1, 0));
  }

  protected override willUpdate(changed: PropertyValues): void {
    /* A finished card only shows its answers. */
    if (this.status !== "open") {
      this._moved = this._announce = false;
      this._focusStep = null;
      this._focusDone = changed.get("status") === "open" && !!this.shadowRoot?.activeElement;
      return;
    }
    const reopened = changed.has("status");
    const restored = this.answers !== this._ownAnswers;

    /* A new or reopened question starts without the previous answer. */
    if (reopened || (!this._several && changed.has("question"))) {
      this._drafts = new Map();
      this._step = 0;
    }
    if (!this._several) {
      if (changed.has("options")) this._prune();
      return;
    }

    if (restored) this._drafts = this._draftsFrom(this.answers);
    if (changed.has("questions")) {
      const before = changed.get("questions") as VuChatQuestionItem[] | undefined;
      this._prune(before);
      /* Stay on the same question when the list around it changes. */
      const shown = before?.[this._renderedStep]?.id;
      if (shown !== undefined && !reopened) {
        this._step = Math.max(
          this.questions.findIndex((q) => q.id === shown),
          0,
        );
      }
    }
    if (reopened || restored || changed.has("questions")) this._writeAnswers();

    const index = this._index;
    if (this.hasUpdated && !reopened && index !== this._renderedStep) {
      this._moved = true;
      this._back = index < this._renderedStep;
      this._announce = this._focusStep !== index;
    }
  }

  protected override updated(): void {
    if (this._focusDone) {
      /* The pressed button is gone: the result takes focus, which also reads it aloud. */
      this._focusDone = false;
      this.renderRoot.querySelector<HTMLElement>(".done")?.focus();
      return;
    }
    const index = this._index;
    this._renderedStep = index;
    if (this._focusStep !== index) return;
    this._focusStep = null;
    const options = this.renderRoot.querySelectorAll<HTMLInputElement>('[part="option"] input');
    ([...options].find((o) => o.checked) ?? options[0])?.focus();
  }

  private _draftsFrom(answers: VuChatQuestionAnswers): Map<string, Draft> {
    const drafts = new Map<string, Draft>();
    for (const { id, options, allowOther } of this._items) {
      if (!Object.hasOwn(answers, id)) continue;
      const { values, other } = answers[id]!;
      const picked = new Set(values.filter((v) => options.some((o) => o.value === v)));
      if (allowOther && other !== undefined) picked.add(OTHER);
      drafts.set(id, { picked, other: other ?? "" });
    }
    return drafts;
  }

  /** Drops picks whose question or option is gone. */
  private _prune(before?: VuChatQuestionItem[]) {
    const drafts = new Map<string, Draft>();
    for (const { id, question, options, allowOther } of this._items) {
      const draft = this._drafts.get(id);
      if (!draft) continue;
      const old = before?.find((q) => q.id === id);
      if (old && old.question !== question) continue;
      const known = new Set(options.map((o) => o.value));
      if (allowOther) known.add(OTHER);
      drafts.set(id, { ...draft, picked: new Set([...draft.picked].filter((v) => known.has(v))) });
    }
    this._drafts = drafts;
  }

  private _draft(item: Resolved): Draft {
    return this._drafts.get(item.id) ?? NO_DRAFT;
  }

  private _setDraft(item: Resolved, draft: Draft) {
    this._drafts = new Map(this._drafts).set(item.id, draft);
    if (!this._several) return;
    this._writeAnswers();
    this._emit<VuChatQuestionChangeDetail>("vu-change", { answers: this.answers });
  }

  private _answerOf({ picked, other }: Draft): VuChatQuestionAnswerDetail {
    const values = [...picked].filter((v) => v !== OTHER);
    return picked.has(OTHER) ? { values, other } : { values };
  }

  private _writeAnswers() {
    const picked = this._items.filter((item) => this._draft(item).picked.size);
    this.answers = this._ownAnswers = Object.fromEntries(
      picked.map((item) => [item.id, this._answerOf(this._draft(item))]),
    );
  }

  private _emit<T>(name: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true }));
  }

  private _toggle(item: Resolved, value: string) {
    const draft = this._draft(item);
    const picked = new Set(item.multiple ? draft.picked : []);
    if (item.multiple && draft.picked.has(value)) picked.delete(value);
    else picked.add(value);
    this._setDraft(item, { ...draft, picked });
    if (value === OTHER && picked.has(OTHER)) {
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLInputElement>('[part="other"]')?.focus(),
      );
    }
  }

  /** The question has an answer that can be sent. */
  private _ready(item: Resolved): boolean {
    const { picked, other } = this._draft(item);
    return picked.size > 0 && (!picked.has(OTHER) || !!other.trim());
  }

  private _submit = () => {
    const item = this._items[this._index]!;
    if (!this._ready(item)) return;
    if (this._several) {
      this._advance();
      return;
    }
    const { values, other } = this._trimmed(item);
    this.answer = this._labels(item.options, { values, other });
    this.status = "answered";
    this._emit<VuChatQuestionAnswerDetail>("vu-answer", other ? { values, other } : { values });
  };

  private _skip = () => {
    if (!this._several) {
      this.status = "skipped";
      this._emit("vu-skip");
      return;
    }
    const item = this._items[this._index]!;
    if (this._draft(item).picked.size) this._setDraft(item, NO_DRAFT);
    this._advance();
  };

  /** Next question, or the end of the card. */
  private _advance() {
    if (this._index < this.questions.length - 1) this._show(this._index + 1, true);
    else this._finish();
  }

  private _show(step: number, focus = false) {
    const previous = this._index;
    if (step === previous) return;
    if (focus) this._focusStep = step;
    if (this.step === undefined) this._step = step;
    this._emit<VuChatQuestionStepDetail>("vu-step-change", { step, previous });
  }

  private _finish() {
    const items = this._items;
    /* The dots can pass a question that must be answered: go back to it. */
    const required = items.findIndex((item) => !item.skippable && !this._ready(item));
    if (required >= 0) {
      this._show(required, true);
      return;
    }
    const answered = items.filter((item) => this._ready(item));
    const skipped = items.filter((item) => !this._ready(item)).map((item) => item.id);
    this.answers = this._ownAnswers = Object.fromEntries(
      answered.map((item) => [item.id, this._trimmed(item)]),
    );
    this.status = answered.length ? "answered" : "skipped";
    this._emit<VuChatQuestionCompleteDetail>("vu-complete", { answers: this.answers, skipped });
  }

  private _trimmed(item: Resolved): VuChatQuestionAnswerDetail {
    const { values, other } = this._answerOf(this._draft(item));
    return other?.trim() ? { values, other: other.trim() } : { values };
  }

  private _labels(
    options: VuChatQuestionOption[],
    { values, other }: VuChatQuestionAnswerDetail,
  ): string[] {
    const labels = values.map((v) => options.find((o) => o.value === v)?.label ?? v);
    return other ? [...labels, other] : labels;
  }

  private _onKey = (e: KeyboardEvent) => {
    if (this.status !== "open" || isComposingKey(e)) return;
    const inField =
      (e.composedPath()[0] as HTMLElement)?.tagName === "INPUT" &&
      (e.composedPath()[0] as HTMLInputElement).type === "text";
    if (inField) {
      if (e.key === "Enter") {
        e.preventDefault();
        this._submit();
      }
      return;
    }
    const item = this._items[this._index]!;
    const n = Number(e.key);
    if (
      Number.isInteger(n) &&
      n >= 1 &&
      n <= item.options.length &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      e.preventDefault();
      this._byKey = true;
      this._toggle(item, item.options[n - 1]!.value);
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      this._submit();
    }
  };

  private _row(
    item: Resolved,
    value: string,
    label: string,
    description: string | undefined,
    index: number | null,
  ) {
    const checked = this._draft(item).picked.has(value);
    const id = `${this._id}-${index ?? "other"}`;
    return html`<label part="option" class=${classMap({ checked })} for=${id}>
      <input
        id=${id}
        type=${item.multiple ? "checkbox" : "radio"}
        name=${this._id}
        .checked=${checked}
        @change=${(e: Event) => {
          this._byKey = (e.target as HTMLElement).matches(":focus-visible");
          this._toggle(item, value);
        }}
      />
      <span class="box" aria-hidden="true">${renderDrawnMark("check", checked)}</span>
      <span class="text">
        <span class="label">${label}</span>
        ${when(description, () => html`<span class="description">${description}</span>`)}
      </span>
      ${when(
        index != null && index < 9,
        () => html`<span class="key" aria-hidden="true"><span>${index! + 1}</span></span>`,
      )}
    </label>`;
  }

  private _renderOther(item: Resolved) {
    const draft = this._draft(item);
    return html`${this._row(item, OTHER, msg("Other", { desc: "Free answer option." }), undefined, null)}
    ${when(
      draft.picked.has(OTHER),
      () =>
        html`<input
          part="other"
          type="text"
          aria-label=${msg("Your answer", { desc: "Free answer field." })}
          placeholder=${msg("Type your answer", { desc: "Free answer placeholder." })}
          .value=${draft.other}
          @input=${(e: Event) =>
            this._setDraft(this._items[this._index]!, {
              picked: draft.picked,
              other: (e.target as HTMLInputElement).value,
            })}
        />`,
    )}`;
  }

  /** Question, detail and choices. */
  private _renderQuestion(item: Resolved) {
    const titleId = `${this._id}-title`;
    return html`<div
      class=${classMap({
        body: true,
        moved: this._moved,
        back: this._back,
        instant: this._byKey,
      })}
    >
      <div class="head">
        <vu-icon class="lead" icon=${ICONS.question} aria-hidden="true"></vu-icon>
        <div>
          <div part="question" id=${titleId}>${item.question}</div>
          ${when(item.detail, () => html`<div class="detail">${item.detail}</div>`)}
        </div>
      </div>
      <div
        class=${classMap({ options: true, multiple: item.multiple })}
        role=${item.multiple ? "group" : "radiogroup"}
        aria-labelledby=${titleId}
      >
        ${item.options.map((o, i) => this._row(item, o.value, o.label, o.description, i))}
        ${when(item.allowOther, () => this._renderOther(item))}
      </div>
    </div>`;
  }

  private _renderProgress(items: Resolved[], index: number) {
    const total = items.length;
    const skipped = items.filter((item) => !this._ready(item) && item !== items[index]).length;
    return html`<div part="progress">
      <div
        class="dots"
        role="group"
        aria-label=${msg("Questions", { desc: "Dots of a question card." })}
      >
        ${items.map((item, i) => {
          const answered = this._ready(item);
          const n = i + 1;
          return html`<button
            part="step"
            type="button"
            class=${classMap({ answered })}
            aria-current=${i === index ? "step" : nothing}
            aria-label=${
              answered
                ? msg(str`Question ${n} of ${total}, answered`, { desc: "Question card dot." })
                : msg(str`Question ${n} of ${total}, not answered`, { desc: "Question card dot." })
            }
            @click=${() => this._show(i)}
          ></button>`;
        })}
      </div>
      <span class="count" id="${this._id}-count"
        >${msg(str`${index + 1} of ${total}`, { desc: "Carousel slide position announced on each slide." })}</span
      >
      ${when(
        index === total - 1 && skipped > 0,
        () =>
          html`<span class="count"
            >${msg(str`${skipped} skipped`, { desc: "Questions left without an answer." })}</span
          >`,
      )}
    </div>`;
  }

  private _renderSummary(question: string, answer: string[] | null) {
    return html`<div class="summary">
      <span part="question">${question}</span>
      <span class=${classMap({ answer: true, skipped: !answer })}
        >${answer ? answer.join(", ") : msg("Skipped", { desc: "Step status: skipped." })}</span
      >
    </div>`;
  }

  private _renderSummaries() {
    if (!this._several) {
      return this._renderSummary(this.question, this.status === "skipped" ? null : this.answer);
    }
    return this.questions.map(({ id, question, options }) => {
      const answer = Object.hasOwn(this.answers, id) ? this.answers[id]! : null;
      return this._renderSummary(question, answer && this._labels(options ?? [], answer));
    });
  }

  private _renderDone() {
    const id = `${this._id}-done`;
    return html`<div part="base" class="done" role="group" aria-labelledby=${id} tabindex="-1">
      <vu-icon class="lead" icon=${ICONS.question} aria-hidden="true"></vu-icon>
      <div class="summaries" id=${id}>${this._renderSummaries()}</div>
    </div>`;
  }

  override render() {
    if (this.status !== "open") return this._renderDone();
    const items = this._items;
    const index = this._index;
    const item = items[index]!;
    const paged = items.length > 1;
    const n = index + 1;
    return html`
      <div
        part="base"
        role="group"
        aria-labelledby=${paged ? `${this._id}-title ${this._id}-count` : `${this._id}-title`}
        @keydown=${this._onKey}
      >
        ${when(
          this.closable,
          () =>
            html`<vu-button
              class="close"
              size="sm"
              variant="ghost"
              iconOnly
              label=${
                this.closeLabel.trim() ||
                msg("Dismiss", { desc: "Accessible name for the alert dismiss control." })
              }
              @click=${() => this._emit("vu-close")}
              ><vu-icon icon=${ICONS.close}></vu-icon
            ></vu-button>`,
        )}
        ${keyed(item.id, this._renderQuestion(item))}
        <div class="footer">
          ${when(paged, () => this._renderProgress(items, index))}
          <div part="actions">
            ${when(
              item.skippable,
              () =>
                html`<vu-button size="sm" variant="ghost" @click=${this._skip}
                  >${msg("Skip", { desc: "Tutorial skip tour button label." })}</vu-button
                >`,
            )}
            <vu-button
              size="sm"
              color="primary"
              ?disabled=${!this._ready(item)}
              @click=${this._submit}
              >${
                n < items.length
                  ? msg("Continue", { desc: "Go to the next question." })
                  : msg("Submit", { desc: "Send the answer to the agent." })
              }</vu-button
            >
          </div>
        </div>
        ${when(
          paged,
          () =>
            html`<span class="visually-hidden" role="status"
              >${
                this._announce
                  ? msg(str`Question ${n} of ${items.length}: ${item.question}`, {
                      desc: "Announced when another question is shown.",
                    })
                  : nothing
              }</span
            >`,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-question": VuChatQuestion;
  }
}
