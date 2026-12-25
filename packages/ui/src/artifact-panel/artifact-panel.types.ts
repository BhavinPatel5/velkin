/** One version of an artifact. */
export type VuArtifactVersion = {
  id: string;
  /** What changed, e.g. "Added the setup fee". */
  note?: string;
  /** Source for the Code view and for comparing versions. */
  code?: string;
  language?: string;
};

/** What the panel shows. */
export type VuArtifactView = "preview" | "code" | "compare";

/** `vu-version-change` / `vu-restore` detail. */
export type VuArtifactVersionDetail = { id: string };

/** `vu-view-change` detail. */
export type VuArtifactViewDetail = { view: VuArtifactView };

/** Preview width. */
export type VuArtifactDevice = "desktop" | "tablet" | "mobile";
