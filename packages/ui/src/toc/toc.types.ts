/** One entry of the table of contents. */
export type VuTocItem = {
  /** `id` of the element the entry leads to. */
  id: string;
  label: string;
  /** Heading level; deeper levels nest under the entry before them. Default: `1`. */
  level?: number;
};

/** `inline` lists the entries; `floating` shows small bars that open into the list. */
export type VuTocVariant = "inline" | "floating";

/** Container whose headings are listed: a CSS selector or an element. */
export type VuTocTarget = string | HTMLElement | null;

/** `vu-change` payload: the section the reader is now in. */
export type VuTocChangeDetail = { value: string; previous: string };

/** `vu-activate` payload: the entry that was picked. */
export type VuTocActivateDetail = { item: VuTocItem };
