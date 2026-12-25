/** One answer choice. */
export type VuChatQuestionOption = { value: string; label: string; description?: string };

/** Question state. */
export type VuChatQuestionStatus = "open" | "answered" | "skipped";

/** `vu-answer` detail: chosen values, plus the typed text when "Other" was used. */
export type VuChatQuestionAnswerDetail = { values: string[]; other?: string };

/** One question of a card that asks several. */
export type VuChatQuestionItem = {
  /** Key of the answer; unique in the card. */
  id: string;
  question: string;
  detail?: string;
  options?: VuChatQuestionOption[];
  /** Falls back to the card's `multiple`. */
  multiple?: boolean;
  /** Falls back to the card's `allowOther`. */
  allowOther?: boolean;
  /** Falls back to the card's `skippable`. */
  skippable?: boolean;
};

/** Answers by question id. `other` is present while "Other" is picked, even before any text. */
export type VuChatQuestionAnswers = Record<string, VuChatQuestionAnswerDetail>;

/** `vu-change` detail: every answer so far. */
export type VuChatQuestionChangeDetail = { answers: VuChatQuestionAnswers };

/** `vu-step-change` detail: 0-based index of the question now shown, and of the one before. */
export type VuChatQuestionStepDetail = { step: number; previous: number };

/** `vu-complete` detail: the answers, and the ids of the questions left without one. */
export type VuChatQuestionCompleteDetail = { answers: VuChatQuestionAnswers; skipped: string[] };
