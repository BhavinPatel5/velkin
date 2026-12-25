import type { VuFileKind } from "../internals/ai/file-kind.js";

/** One changed file. */
export type VuScmFile = { path: string; kind?: VuFileKind; added?: number; removed?: number };

/** `vu-commit` detail. */
export type VuScmCommitDetail = { message: string };

/** `vu-stage` / `vu-unstage` / `vu-open` detail; an empty `path` means every file in the section. */
export type VuScmFileDetail = { path: string };

export type { VuFileKind } from "../internals/ai/file-kind.js";
