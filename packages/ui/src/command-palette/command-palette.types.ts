/** One command in the palette. */
export type VuCommandItem = {
  /** Stable id sent with `vu-select`. */
  value: string;
  label: string;
  /** Section heading the command is listed under. */
  group?: string;
  /** Secondary text (a path, what it does). */
  detail?: string;
  /** Shortcut shown on the row, e.g. `mod+shift+p` (display only). */
  shortcut?: string;
  /** Icon id for the leading glyph. */
  icon?: string;
  /** Extra words that should find this command. */
  keywords?: string[];
  disabled?: boolean;
};

/** `vu-select` detail. */
export type VuCommandSelectDetail = { value: string };

/** `vu-open-change` detail. */
export type VuCommandPaletteOpenDetail = { open: boolean };
