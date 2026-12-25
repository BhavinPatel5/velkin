import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuEmojiPicker as VuEmojiPickerElement,
  VuEmojiPickerChangeDetail,
  VuEmojiPickerRecentDetail,
  VuEmojiPickerSkinToneDetail,
} from "@velkin/ui/emoji-picker";

export const VuEmojiPicker = createComponent({
  displayName: "EmojiPicker",
  react: React,
  tagName: "vu-emoji-picker",
  elementClass: VuEmojiPickerElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuEmojiPickerChangeDetail>>,
    onVuRecentChange: "vu-recent-change" as EventName<CustomEvent<VuEmojiPickerRecentDetail>>,
    onVuSkinToneChange: "vu-skin-tone-change" as EventName<
      CustomEvent<VuEmojiPickerSkinToneDetail>
    >,
  },
});
export type * from "@velkin/ui/emoji-picker";
