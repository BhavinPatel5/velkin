export type VuEmojiPickerSize = "sm" | "md" | "lg";

/** `ghost` paints nothing, for use inside a popover; `outline` draws a panel. */
export type VuEmojiPickerVariant = "ghost" | "outline";

/** `0` is the yellow default; `1` (light) to `5` (dark) follow the Fitzpatrick scale of Unicode. */
export type VuEmojiSkinTone = 0 | 1 | 2 | 3 | 4 | 5;

/** One emoji of a `data.json` or `compact.json` file from `emojibase-data`, in any of its languages. */
export type VuEmojiPickerEntry = {
  /** The emoji character (`data.json`). */
  emoji?: string;
  /** The emoji character (`compact.json`). */
  unicode?: string;
  label: string;
  tags?: string[];
  /** Emojibase group, `0` (smileys) to `9` (flags). Entries without one are left out. */
  group?: number;
  order?: number;
  /** Emoji version, used to hide emoji that the device cannot draw. */
  version?: number;
  /** Present when the emoji has skin tones. */
  skins?: readonly unknown[];
};

/** The entries, or a function that loads them the first time the picker shows. */
export type VuEmojiPickerData =
  readonly VuEmojiPickerEntry[] | (() => Promise<readonly VuEmojiPickerEntry[]>);

/** `vu-change`: the user picked an emoji. */
export type VuEmojiPickerChangeDetail = {
  /** The emoji to insert, with its skin tone. */
  emoji: string;
  /** Its name, e.g. "thumbs up". */
  label: string;
  /** The emoji without a skin tone. */
  baseEmoji: string;
  /** Skin tone of `emoji`; `0` when it has none. */
  skinTone: VuEmojiSkinTone;
};

/** `vu-recent-change`: the new list, newest first. */
export type VuEmojiPickerRecentDetail = { recent: string[] };

/** `vu-skin-tone-change`: the user chose another skin tone. */
export type VuEmojiPickerSkinToneDetail = { skinTone: VuEmojiSkinTone };
