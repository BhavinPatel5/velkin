import { clampLevel } from "./stream-level.js";

/**
 * Reads the loudness outline of a recording for `peaks`: `count` numbers from 0 to 1, where the
 * loudest part is 1. An `ArrayBuffer` is a whole audio file and is decoded first; it stays usable.
 */
export async function computePeaks(
  source: ArrayBuffer | AudioBuffer,
  count = 256,
): Promise<number[]> {
  const total = Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 256;
  /* An offline context decodes without opening the sound output, and needs no closing. */
  const audio =
    "getChannelData" in source
      ? source
      : await new OfflineAudioContext(1, 1, 44100).decodeAudioData(source.slice(0));
  const peaks = new Array<number>(Math.min(total, audio.length)).fill(0);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const samples = audio.getChannelData(c);
    for (let i = 0; i < samples.length; i++) {
      const at = Math.floor((i * peaks.length) / samples.length);
      const size = Math.abs(samples[i]!);
      if (size > peaks[at]!) peaks[at] = size;
    }
  }
  const loudest = peaks.reduce((a, b) => Math.max(a, b), 0);
  return loudest ? peaks.map((p) => p / loudest) : peaks;
}

/** Fits peaks to `count` bars: the loudest of each group, or repeated when there are too few. */
export function resamplePeaks(peaks: readonly number[], count: number): number[] {
  if (!peaks.length || count < 1) return [];
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i * peaks.length) / count);
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / count));
    let peak = 0;
    for (let p = from; p < to; p++) peak = Math.max(peak, clampLevel(Math.abs(peaks[p]!)));
    return peak;
  });
}
