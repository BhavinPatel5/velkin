import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatQuestion as VuChatQuestionElement,
  VuChatQuestionAnswerDetail,
  VuChatQuestionChangeDetail,
  VuChatQuestionCompleteDetail,
  VuChatQuestionStepDetail,
} from "@velkin/ui/chat-question";

export const VuChatQuestion = createComponent({
  displayName: "ChatQuestion",
  react: React,
  tagName: "vu-chat-question",
  elementClass: VuChatQuestionElement,
  events: {
    onVuAnswer: "vu-answer" as EventName<CustomEvent<VuChatQuestionAnswerDetail>>,
    onVuSkip: "vu-skip" as EventName<CustomEvent<void>>,
    onVuChange: "vu-change" as EventName<CustomEvent<VuChatQuestionChangeDetail>>,
    onVuStepChange: "vu-step-change" as EventName<CustomEvent<VuChatQuestionStepDetail>>,
    onVuComplete: "vu-complete" as EventName<CustomEvent<VuChatQuestionCompleteDetail>>,
    onVuClose: "vu-close" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/chat-question";
