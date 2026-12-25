import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuAudioPlayer as VuAudioPlayerElement,
  VuAudioPlayerErrorDetail,
  VuAudioPlayerPlaybackDetail,
  VuAudioPlayerRateDetail,
  VuAudioPlayerSeekDetail,
  VuAudioPlayerVolumeDetail,
} from "@velkin/ui/audio-player";

export const VuAudioPlayer = createComponent({
  displayName: "AudioPlayer",
  react: React,
  tagName: "vu-audio-player",
  elementClass: VuAudioPlayerElement,
  events: {
    onVuLoad: "vu-load" as EventName<CustomEvent<VuAudioPlayerPlaybackDetail>>,
    onVuPlay: "vu-play" as EventName<CustomEvent<VuAudioPlayerPlaybackDetail>>,
    onVuPause: "vu-pause" as EventName<CustomEvent<VuAudioPlayerPlaybackDetail>>,
    onVuEnded: "vu-ended" as EventName<CustomEvent<VuAudioPlayerPlaybackDetail>>,
    onVuTimeUpdate: "vu-time-update" as EventName<CustomEvent<VuAudioPlayerPlaybackDetail>>,
    onVuSeek: "vu-seek" as EventName<CustomEvent<VuAudioPlayerSeekDetail>>,
    onVuVolumeChange: "vu-volume-change" as EventName<CustomEvent<VuAudioPlayerVolumeDetail>>,
    onVuRateChange: "vu-rate-change" as EventName<CustomEvent<VuAudioPlayerRateDetail>>,
    onVuError: "vu-error" as EventName<CustomEvent<VuAudioPlayerErrorDetail>>,
  },
});
export type * from "@velkin/ui/audio-player";
