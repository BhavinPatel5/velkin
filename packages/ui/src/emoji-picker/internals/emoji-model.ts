import type { VuEmojiPickerEntry, VuEmojiSkinTone } from "../emoji-picker.types.js";

export type EmojiEntry = {
  emoji: string;
  label: string;
  /** Lowercase, accent-free words with a space before each: label, then tags after a newline. */
  search: string;
  group: number;
  tones: boolean;
  version: number;
};

/** One drawn emoji: `text` carries the skin tone. */
export type EmojiCell = { entry: EmojiEntry; text: string };

/** Recent emoji use `-1`; the rest are emojibase groups. */
export const RECENT_GROUP = -1;
/** Emojibase group with loose skin tones and hair styles. */
const COMPONENT_GROUP = 2;
const FLAG_GROUP = 9;

const words = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}#*+]+/u)
    .filter(Boolean)
    .map((word) => ` ${word}`)
    .join("");

function entry(
  emoji: string,
  label: string,
  tags: string,
  group: number,
  tones: boolean,
  version: number,
): EmojiEntry {
  return { emoji, label, search: `${words(label)}\n${words(tags)}`, group, tones, version };
}

/** Reads the compact text written by `scripts/generate-emoji-data.mjs`. */
export function parseEmojiData(data: string): EmojiEntry[] {
  const out: EmojiEntry[] = [];
  let group = 0;
  for (const line of data.split("\n")) {
    if (/^#\d$/.test(line)) {
      group = Number(line.slice(1));
      continue;
    }
    const [emoji = "", label = "", tags = "", tones = "", version = ""] = line.split("|");
    out.push(entry(emoji, label, tags, group, tones === "1", Number(version)));
  }
  return out;
}

/** Reads `data.json` or `compact.json` of `emojibase-data`. */
export function readEmojibase(data: readonly VuEmojiPickerEntry[]): EmojiEntry[] {
  return data
    .filter((e) => e.group !== undefined && e.group !== COMPONENT_GROUP && (e.emoji || e.unicode))
    .sort((a, b) => a.group! - b.group! || (a.order ?? 0) - (b.order ?? 0))
    .map((e) =>
      entry(
        e.emoji || e.unicode!,
        e.label,
        (e.tags ?? []).join(" "),
        e.group!,
        !!e.skins?.length,
        e.version ?? 0,
      ),
    );
}

/** Adds a skin tone after the first character and after every further person in a joined emoji. */
export function withSkinTone(emoji: string, tone: VuEmojiSkinTone): string {
  if (!tone) return emoji;
  return emoji.replace(
    /^(.)\uFE0F?|[\u{1F466}-\u{1F469}\u{1F9D1}]/gu,
    (match, first?: string) => (first ?? match) + String.fromCodePoint(0x1f3fa + tone),
  );
}

/** Skin tone of an emoji that may carry one. */
export function skinToneOf(emoji: string): VuEmojiSkinTone {
  const tone = /[\u{1F3FB}-\u{1F3FF}]/u.exec(emoji);
  return tone ? ((tone[0].codePointAt(0)! - 0x1f3fa) as VuEmojiSkinTone) : 0;
}

/** The same key for an emoji with and without a skin tone or presentation mark. */
export const emojiKey = (emoji: string): string =>
  emoji.replace(/[\u{1F3FB}-\u{1F3FF}]|\uFE0F/gu, "");

/** Emoji for a query: every word must start a word of the name or tags; name matches come first. */
export function searchEmoji(entries: readonly EmojiEntry[], query: string): EmojiEntry[] {
  const typed = query.trim();
  const terms = words(typed).split(" ").filter(Boolean);
  if (!terms.length) {
    return typed ? entries.filter((e) => emojiKey(e.emoji) === emojiKey(typed)) : [];
  }
  const ranks: EmojiEntry[][] = [[], [], []];
  for (const e of entries) {
    if (!terms.every((term) => e.search.includes(` ${term}`))) continue;
    const label = e.search.slice(0, e.search.indexOf("\n"));
    const rank = label.startsWith(` ${terms.join(" ")}`)
      ? 0
      : terms.every((term) => label.includes(` ${term}`))
        ? 1
        : 2;
    ranks[rank]!.push(e);
  }
  return ranks.flat();
}

/** One emoji per version, newest first; a font that draws it draws the rest of that version. */
const VERSION_SAMPLES: readonly (readonly [number, string])[] = [
  [18, "🫫"],
  [17, "🫪"],
  [16, "🫩"],
  [15.1, "🐦‍🔥"],
  [15, "🫨"],
  [14, "🫠"],
  [13.1, "😮‍💨"],
  [13, "🥲"],
  [12.1, "🧑‍🦰"],
  [12, "🥱"],
];

let drawable: { version: number; flags: boolean } | null = null;

/** What the device font can draw, measured once; everything when there is no canvas to measure on. */
function measureDrawable(): { version: number; flags: boolean } {
  if (drawable) return drawable;
  const all = { version: Infinity, flags: true };
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    ctx = canvas.getContext("2d", { willReadFrequently: true });
  } catch {
    /* No canvas. */
  }
  if (!ctx) return (drawable = all);
  const c = ctx;
  c.textBaseline = "top";
  c.font = `100px ${EMOJI_FONT}`;
  c.scale(0.01, 0.01);
  const pixel = (text: string, color: string): string => {
    c.clearRect(0, 0, 100, 100);
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    return c.getImageData(0, 0, 1, 1).data.join();
  };
  /* A colour emoji ignores the text colour; a missing glyph follows it. A joined emoji that the
     font lacks falls apart into two and gets wider. */
  const face = c.measureText("😀").width;
  const draws = (text: string): boolean => {
    const dark = pixel(text, "#000");
    return (
      dark !== "0,0,0,0" && dark === pixel(text, "#fff") && c.measureText(text).width < face * 1.5
    );
  };
  if (!draws("😀")) return (drawable = all);
  const newest = VERSION_SAMPLES.find(([, sample]) => draws(sample));
  return (drawable = { version: newest?.[0] ?? 11, flags: draws("🇫🇷") });
}

/** Drops emoji that would show as an empty box, and country flags where the font has only letters. */
export function drawableEmoji(entries: EmojiEntry[]): EmojiEntry[] {
  const { version, flags } = measureDrawable();
  return entries.filter(
    (e) =>
      e.version <= version &&
      (flags || e.group !== FLAG_GROUP || !/^[\u{1F1E6}-\u{1F1FF}]/u.test(e.emoji)),
  );
}

export const EMOJI_FONT =
  '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';
