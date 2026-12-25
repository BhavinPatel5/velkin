/** `compact`: one row. `card`: title, waveform and controls stacked. */
export type VuAudioPlayerLayout = "compact" | "card";

/** Surface: a raised card, a soft fill, or none. */
export type VuAudioPlayerVariant = "elevated" | "soft" | "ghost";

/** Native preload hint. */
export type VuAudioPlayerPreload = "none" | "metadata" | "auto";

/** Detail for `vu-load`, `vu-play`, `vu-pause`, `vu-ended` and `vu-time-update`; `duration` is `0` while unknown. */
export type VuAudioPlayerPlaybackDetail = { currentTime: number; duration: number };

/** Detail for `vu-seek`. */
export type VuAudioPlayerSeekDetail = { currentTime: number; previousTime: number };

/** Detail for `vu-volume-change`. */
export type VuAudioPlayerVolumeDetail = { volume: number; muted: boolean };

/** Detail for `vu-rate-change`. */
export type VuAudioPlayerRateDetail = { playbackRate: number };

/** Detail for `vu-error`: the browser's `MediaError` code and message. */
export type VuAudioPlayerErrorDetail = { code: number; message: string };
