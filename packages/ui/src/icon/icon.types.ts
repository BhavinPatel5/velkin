/** Rotation — quarter turns (number), `deg` string, or numeric string. */
export type VuIconRotateValue = string | number;

/** Flip descriptor matching Iconify vocabulary. */
export type VuIconFlip = "" | "horizontal" | "vertical" | "horizontal,vertical";

/** Iconify collection defaults (viewBox offsets and default box). */
export interface IconifyCollection {
  left?: number;
  top?: number;
  width?: number;
  height?: number;
}

/** Rotation and flips stored with an icon or alias. */
export interface IconifyTransform {
  /** Quarter turns clockwise. */
  rotate?: number;
  hFlip?: boolean;
  vFlip?: boolean;
}

/** Second name for an icon of the same set, with optional overrides and transforms. */
export interface IconifyAlias extends IconifyCollection, IconifyTransform {
  parent: string;
}

/** Iconify set payload for `registerLocalSet`. */
export interface IconifySetData extends IconifyCollection {
  icons?: Record<string, IconifyIcon>;
  aliases?: Record<string, IconifyAlias>;
}

/** Single Iconify glyph body and optional overrides. */
export interface IconifyIcon extends IconifyTransform {
  body?: string;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  viewBox?: string;
}
