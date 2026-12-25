import { canUseDocument } from "../utils/env.js";

/** Time between two level readings (ms); about one bar of a live waveform. */
const READ_EVERY_MS = 60;

/** How often a stream without sound is asked for an audio track (ms). */
const TRACK_CHECK_MS = 250;

/** Speech sits between these loudness values (dBFS); they map to 0 and 1. */
const QUIET_DB = -55;
const LOUD_DB = -10;

const GESTURES = ["pointerup", "keydown"] as const;

let context: AudioContext | null = null;
let users = 0;

/** Browsers may start or put the context to sleep; any later gesture wakes it. */
function wake(): void {
  if (!context || context.state === "running" || context.state === "closed") return;
  context.resume().catch(() => {});
}

/** One context for the whole page (browsers allow only a few), closed with its last user. */
function acquireContext(): AudioContext | null {
  if (!canUseDocument() || typeof globalThis.AudioContext !== "function") return null;
  if (!context) {
    try {
      context = new AudioContext();
    } catch {
      return null;
    }
    for (const type of GESTURES) document.addEventListener(type, wake, true);
  }
  users++;
  wake();
  return context;
}

function releaseContext(): void {
  if (!context || --users > 0) return;
  users = 0;
  for (const type of GESTURES) document.removeEventListener(type, wake, true);
  context.close().catch(() => {});
  context = null;
}

/** A level as 0–1; anything that is not a number is silence. */
export function clampLevel(level: number): number {
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
}

/** Loudness of one block of samples as 0–1, on the decibel scale the ear uses. */
export function samplesToLevel(samples: Float32Array): number {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  const db = 20 * Math.log10(Math.sqrt(sum / (samples.length || 1)));
  return clampLevel((db - QUIET_DB) / (LOUD_DB - QUIET_DB));
}

/** Reads the loudness of a stream while it is set. Never stops the stream: its owner does. */
export class StreamLevelMeter {
  private _stream: MediaStream | null = null;
  private _source: MediaStreamAudioSourceNode | null = null;
  private _raf = 0;
  private _trackCheck: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly _onLevel: (level: number) => void) {}

  /** Measures `stream` from now on; `null` stops measuring and lets go of the audio context. */
  set(stream: MediaStream | null): void {
    if (stream === this._stream) return;
    this._stop();
    this._stream = stream;
    if (stream) this._start(stream);
  }

  private _start(stream: MediaStream): void {
    const ctx = acquireContext();
    if (!ctx) return;
    let analyser: AnalyserNode;
    try {
      this._source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      this._source.connect(analyser);
    } catch {
      /* A stream without an audio track cannot be measured. */
      this._source = null;
      releaseContext();
      this._waitForTrack(stream);
      return;
    }
    const samples = new Float32Array(analyser.fftSize);
    let last = 0;
    const read = (now: number) => {
      this._raf = requestAnimationFrame(read);
      if (now - last < READ_EVERY_MS) return;
      last = now;
      analyser.getFloatTimeDomainData(samples);
      this._onLevel(samplesToLevel(samples));
    };
    this._raf = requestAnimationFrame(read);
  }

  /** Asks again and again: a script that adds a track to a stream causes no event. */
  private _waitForTrack(stream: MediaStream): void {
    if (stream.getAudioTracks().length) return;
    this._trackCheck = setInterval(() => {
      if (!stream.getAudioTracks().length) return;
      clearInterval(this._trackCheck);
      this._start(stream);
    }, TRACK_CHECK_MS);
  }

  private _stop(): void {
    clearInterval(this._trackCheck);
    if (!this._source) return;
    cancelAnimationFrame(this._raf);
    this._source.disconnect();
    this._source = null;
    releaseContext();
  }
}
