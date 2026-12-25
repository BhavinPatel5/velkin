/** One open document. */
export type VuDocumentTab = {
  /** Stable id (usually the path). */
  value: string;
  label: string;
  /** Secondary text shown in the tooltip (e.g. the folder). */
  detail?: string;
  /** Icon id for the leading glyph. */
  icon?: string;
  /** Has unsaved changes: shows a dot (the close control on hover / focus). */
  dirty?: boolean;
  /** Can be closed. Default: true. */
  closable?: boolean;
};

/** `vu-change` / `vu-close` detail. */
export type VuDocumentTabsDetail = { value: string };
