/** One match: the line's text and where the match sits in it. */
export type VuSearchMatch = { line: number; text: string; start: number; length: number };

/** Matches in one file. */
export type VuSearchFileResult = { file: string; matches: VuSearchMatch[] };

/** `vu-search` detail. */
export type VuSearchDetail = {
  query: string;
  replace: string;
  matchCase: boolean;
  wholeWord: boolean;
  regex: boolean;
};

/** `vu-open` detail: `start` and `length` place the match in its line. */
export type VuSearchOpenDetail = { file: string; line: number; start?: number; length?: number };

/** `vu-replace` detail: one match (placed by `start` and `length`) when `line` is set, else the file. */
export type VuSearchReplaceDetail = {
  file: string;
  line?: number;
  start?: number;
  length?: number;
  replace: string;
};
