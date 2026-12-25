import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuMessageQueue as VuMessageQueueElement,
  VuQueueEditDetail,
  VuQueueItemDetail,
} from "@velkin/ui/message-queue";

export const VuMessageQueue = createComponent({
  displayName: "MessageQueue",
  react: React,
  tagName: "vu-message-queue",
  elementClass: VuMessageQueueElement,
  events: {
    onVuPauseChange: "vu-pause-change" as EventName<CustomEvent<{ paused: boolean }>>,
    onVuEdit: "vu-edit" as EventName<CustomEvent<VuQueueEditDetail>>,
    onVuSendNow: "vu-send-now" as EventName<CustomEvent<VuQueueItemDetail>>,
    onVuRemove: "vu-remove" as EventName<CustomEvent<VuQueueItemDetail>>,
  },
});
export type * from "@velkin/ui/message-queue";
