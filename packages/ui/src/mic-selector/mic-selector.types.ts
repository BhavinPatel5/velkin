/** Trigger and button scale. */
export type VuMicSelectorSize = "sm" | "md" | "lg";

/**
 * `prompt`: permission is needed. `ready`: microphones are listed. `denied`: the browser blocks
 * access. `no-device`: none is connected. `disconnected`: the chosen one is gone. `busy`: it could
 * not be opened. `unsupported`: no microphone access in this browser or on an insecure page.
 */
export type VuMicSelectorState =
  "prompt" | "ready" | "denied" | "no-device" | "disconnected" | "busy" | "unsupported";

/** Detail for `vu-change`. */
export type VuMicSelectorChangeDetail = { value: string; label: string };

/** Detail for `vu-stream`; `stream` is `null` when the microphone is turned off. */
export type VuMicSelectorStreamDetail = { stream: MediaStream | null };

/** Detail for `vu-mute-change`. */
export type VuMicSelectorMuteChangeDetail = { muted: boolean };

/** Detail for `vu-state-change`. */
export type VuMicSelectorStateChangeDetail = { state: VuMicSelectorState };
