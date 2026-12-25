/** A direct action in the menu (add files, add a folder…). */
export type VuComposerAction = {
  value: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
};

/** One choice inside a submenu. */
export type VuComposerChoice = { value: string; label: string; description?: string };

/** A submenu with one current choice (mode, agent, permissions…). */
export type VuComposerSubmenu = {
  value: string;
  label: string;
  icon?: string;
  options: VuComposerChoice[];
  /** Current choice `value`. */
  selected?: string;
};

/** `vu-action` detail. */
export type VuComposerActionDetail = { value: string };

/** `vu-menu-change` detail. */
export type VuComposerMenuChangeDetail = { menu: string; value: string };
