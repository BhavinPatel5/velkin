/**
 * Library icon registry — single source of truth for every Iconify name used
 * inside `vu-*` components.
 *
 * Why this exists
 * ----------------
 * - **Swap an icon set in one place.** Want to move every chevron from `ion:*`
 *   to `material-symbols:*`? Edit this file, done. No project-wide grep.
 * - **Find them all at a glance.** New consumer wants to know which Iconify
 *   sets the library depends on? Open this file.
 * - **Pairs with the offline bundler.** `iconify-offline.ts` extracts icon
 *   names from quoted strings; keeping ours collected here keeps the offline
 *   bundle deterministic.
 *
 * Naming policy
 * --------------
 * Keys are **purpose-named**, not glyph-named. Use `close` (not `xMark`),
 * `intentDanger` (not `alertCircle`). That way the call site reads the
 * intent, and changing the underlying glyph is a non-breaking edit here.
 *
 * Adding a new icon
 * ------------------
 * 1. Pick a purpose-named key (camelCase) — group it semantically near siblings.
 * 2. Add a one-line `/** ... *\/` comment above the entry describing the role.
 * 3. Import via `import { ICONS } from "../../internals/icon.js";` and use
 *    `<vu-icon icon=${ICONS.yourKey}></vu-icon>`.
 *
 * @example
 *   import { ICONS } from "../../internals/icon.js";
 *   html`<vu-icon icon=${ICONS.close}></vu-icon>`;
 */
export const ICONS = {
  /** Generic dismiss affordance (alert, dialog, drawer, chip, snackbar, ...). */
  close: "ion:close",

  /** Direction affordance — collapsed/down (accordion expand, dropdown). */
  chevronDown: "ion:chevron-down",
  /** Pop-up / select trigger — the up/down chevron pair (combobox, pagination page picker). */
  selectChevron: "ion:chevron-expand-outline",
  /** Direction affordance — expanded/up (accordion collapse, dropdown reverse). */
  chevronUp: "ion:chevron-up",
  /** Direction affordance — start (RTL-aware via icon's flip prop, not the name). */
  chevronLeft: "ion:chevron-back",
  /** Direction affordance — end (RTL-aware via icon's flip prop, not the name). */
  chevronRight: "ion:chevron-forward",

  /** Status / intent — informational (alert/notification "primary" intent). */
  intentInfo: "ion:information-circle",
  /** Status / intent — success / completed. */
  intentSuccess: "ion:checkmark-circle",
  /** Status / intent — warning (assertive but not destructive). */
  intentWarning: "ion:warning",
  /** Status / intent — danger / error / destructive. */
  intentDanger: "ion:alert-circle",

  /** Generic person silhouette — used as the final fallback for avatars without name or image. */
  person: "ion:person",

  /** Horizontal three-dot affordance — overflow / "more" trigger (breadcrumb collapse, menu reveal). */
  ellipsis: "ion:ellipsis-horizontal",

  /** Hamburger affordance — full menu reveal (adaptive-bar full overflow, navbar drawer). */
  menu: "ion:menu",

  /** Reset-to-default affordance (theme generator token rows). */
  reset: "ion:refresh-outline",

  /** Light theme affordance (`vu-theme-switcher`). */
  themeLight: "ion:sunny-outline",
  /** Dark theme affordance (`vu-theme-switcher`). */
  themeDark: "ion:moon-outline",
  /** System theme affordance (`vu-theme-switcher`). */
  themeSystem: "ion:desktop-outline",

  /** Copy-to-clipboard affordance (`vu-code-block`, chat message actions). */
  copy: "ion:copy-outline",

  /** Notification bell affordance (badge anchors, preview samples). */
  notifications: "ion:notifications-outline",

  /** Stepper decrement affordance (`vu-counter`, quantity fields). */
  decrement: "ion:remove",
  /** Stepper increment affordance (`vu-counter`, quantity fields). */
  increment: "ion:add",

  /** Step error node glyph (`vu-steps`, `vu-step-item`). */
  stepError: "ion:close",

  /** Password visible affordance (`vu-input`). */
  visibility: "ion:eye",
  /** Password hidden affordance (`vu-input`). */
  visibilityOff: "ion:eye-off",

  /** Filter / search affordance (`vu-combobox`). */
  search: "ion:search",

  /** Menu row selected checkmark (`vu-dropdown-item`). */
  check: "ion:checkmark",

  /** Browse / folder pick affordance (`vu-file-picker`). */
  folder: "ion:folder",

  /** Expanded folder row glyph (`vu-tree`). */
  treeFolderOpen: "ion:folder-open",

  /** Default empty dropzone glyph (`vu-file-picker`). */
  cloudUpload: "ion:cloud-upload",

  /** Download action (`vu-file-viewer`). */
  download: "ion:download-outline",
  /** Hand over to another program (`vu-scheduler` export). */
  share: "ion:share-outline",
  /** Print (`vu-scheduler`). */
  print: "ion:print-outline",

  /** Full-size / open preview affordance (`vu-file-viewer`). */
  openInNew: "ion:open-outline",

  /** Fullscreen preview toggle (`vu-file-viewer`). */
  fullscreen: "ion:expand-outline",

  /** Remove-from-selection control (`vu-file-viewer`, file list rows). */
  removeCircle: "ion:close-circle-outline",

  /** Broken or unavailable link preview (`vu-file-viewer`). */
  linkOff: "ion:unlink-outline",

  /** Inline preview unavailable (`vu-file-viewer`). */
  fileEyeOff: "ion:eye-off-outline",

  /** View / preview available affordance (`vu-file-viewer`). */
  fileEye: "ion:eye-outline",

  /** Image file kind label (`vu-file-viewer`). */
  previewImage: "ion:image-outline",

  /** PDF file kind label (`vu-file-viewer`). */
  previewPdf: "ion:reader-outline",

  /** Video file kind label (`vu-file-viewer`). */
  previewVideo: "ion:play-circle-outline",

  /** Audio file kind label (`vu-file-viewer`). */
  previewAudio: "ion:musical-notes-outline",

  /** Text file kind label (`vu-file-viewer`). */
  previewText: "ion:document-text-outline",

  /** 3D model file kind label (`vu-file-viewer`). */
  previewModel: "ion:cube-outline",

  /** Unknown file kind label (`vu-file-viewer`). */
  previewOther: "ion:document-outline",

  /** Start playback (`vu-video`). */
  play: "ion:play",
  /** Pause playback (`vu-video`). */
  pause: "ion:pause",
  /** Audible output (`vu-video`). */
  volumeHigh: "ion:volume-high",
  /** Muted output (`vu-video`). */
  volumeMute: "ion:volume-mute",
  /** Exit fullscreen preview (`vu-video`; enter uses `fullscreen`). */
  fullscreenExit: "ion:contract-outline",

  /** Expression filter field glyph (`vu-advanced-filter`). */
  filter: "ion:filter-outline",
  /** Visual filter builder toggle (`vu-advanced-filter`). */
  filterBuilder: "ion:options-outline",
  /** Expand filter builder into a dialog (`vu-advanced-filter`). */
  filterBuilderExpand: "ion:expand-outline",
  /** Collapse filter builder dialog back to the popover (`vu-advanced-filter`). */
  filterBuilderCollapse: "ion:contract-outline",
  /** Drag-to-reorder handle (`vu-advanced-filter` builder rows/groups). */
  dragHandle: "ion:reorder-three-outline",
  /** Flatten a nested filter group back into its parent (`vu-advanced-filter`). */
  ungroup: "ion:chevron-expand-outline",
  /** Add a filter condition row (`vu-advanced-filter`). */
  addCondition: "ion:add-outline",
  /** Add a nested filter group (`vu-advanced-filter`). */
  addGroup: "ion:folder-outline",
  /** Folder attached as context (`vu-context-chip`). */
  folderOutline: "ion:folder-outline",
  /** Column-reference suggestion glyph (`vu-advanced-filter`). */
  filterColumn: "ion:grid-outline",
  /** Operator suggestion glyph (`vu-advanced-filter`). */
  filterOperator: "ion:code-outline",
  /** Value suggestion glyph (`vu-advanced-filter`). */
  filterValue: "ion:text-outline",
  /** Logic keyword (AND/OR) suggestion glyph (`vu-advanced-filter`). */
  filterLogic: "ion:git-merge-outline",
  /** Date/time field trigger (`vu-date-picker`). */
  calendar: "ion:calendar",

  /** Canvas zoom-in control (`vu-flow`). */
  zoomIn: "ion:add-outline",
  /** Canvas zoom-out control (`vu-flow`). */
  zoomOut: "ion:remove-outline",
  /** Fit all nodes in view (`vu-flow`). */
  fitView: "ion:expand-outline",
  /** Lock canvas interaction (`vu-flow`). */
  lockClosed: "ion:lock-closed",
  /** Unlock canvas interaction (`vu-flow`). */
  lockOpen: "ion:lock-open-outline",

  /** Send message affordance (`vu-chat-composer`). */
  send: "ion:send",
  /** Stop generation affordance (`vu-ai-chat`). */
  stop: "ion:stop",
  /** Attach file affordance (`vu-chat-attachment` / composer tools). */
  attach: "ion:attach",
  /** Thumbs-up feedback (`vu-chat-message-actions`). */
  thumbUp: "ion:thumbs-up-outline",
  /** Thumbs-down feedback (`vu-chat-message-actions`). */
  thumbDown: "ion:thumbs-down-outline",
  /** Jump / scroll-to-bottom affordance (`vu-chat`). */
  arrowDown: "ion:arrow-down",
  /** Document / file glyph (`vu-chat-attachment`). */
  document: "ion:document-outline",
  /** Default rating glyph (`vu-rating`). */
  emptyList: "ion:file-tray-outline",
  formatBold: "lucide:bold",
  formatItalic: "lucide:italic",
  formatUnderline: "lucide:underline",
  formatStrike: "lucide:strikethrough",
  formatText: "lucide:type",
  formatHeading1: "lucide:heading-1",
  formatHeading2: "lucide:heading-2",
  formatHeading3: "lucide:heading-3",
  formatBulletList: "lucide:list",
  formatOrderedList: "lucide:list-ordered",
  formatQuote: "lucide:quote",
  formatCodeBlock: "lucide:square-code",
  formatLink: "lucide:link",
  formatRule: "lucide:minus",
  formatCode: "lucide:code",
  formatUndo: "lucide:undo-2",
  formatRedo: "lucide:redo-2",
  micOff: "ion:mic-off-outline",
  emojiSmileys: "ion:happy-outline",
  emojiPeople: "ion:people-outline",
  emojiAnimals: "ion:paw-outline",
  emojiFood: "ion:fast-food-outline",
  emojiTravel: "ion:car-outline",
  emojiActivities: "ion:football-outline",
  emojiObjects: "ion:bulb-outline",
  emojiSymbols: "ion:shapes-outline",
  emojiFlags: "ion:flag-outline",
  mapNorth: "lucide:navigation-2",
  mapLocate: "ion:locate-outline",
  keypadDelete: "ion:backspace-outline",
  rating: "ion:star",
  /** Unfilled rating glyph (`vu-rating`). */
  ratingEmpty: "ion:star-outline",
  checkpoint: "ion:git-commit-outline",
  deviceDesktop: "ion:desktop-outline",
  deviceTablet: "ion:tablet-portrait-outline",
  devicePhone: "ion:phone-portrait-outline",
  back: "ion:arrow-back",
  forward: "ion:arrow-forward",
  globe: "ion:globe-outline",
  question: "ion:help-circle-outline",
  plan: "ion:list-outline",
  edit: "ion:create-outline",
  trash: "ion:trash-outline",
  clock: "ion:time-outline",
  arrowUp: "ion:arrow-up",
  branch: "ion:git-branch-outline",
  files: "ion:documents-outline",
  sparkles: "ion:sparkles-outline",
  settings: "ion:settings-outline",
  replace: "ion:swap-horizontal-outline",
  sync: "ion:sync-outline",
  sourceControl: "ion:git-network-outline",
  mic: "ion:mic-outline",
  code: "ion:code-slash-outline",
  pen: "ion:brush-outline",
  shapeArrow: "ion:arrow-forward-outline",
  shapeRect: "ion:square-outline",
  shapeEllipse: "ion:ellipse-outline",
  textTool: "ion:text-outline",
  crop: "ion:crop-outline",
  undo: "ion:arrow-undo-outline",
  redo: "ion:arrow-redo-outline",
  region: "ion:scan-outline",
  terminal: "ion:terminal-outline",
  plug: "ion:extension-puzzle-outline",
} as const;

/** Union of every registry key. */
export type VuLibraryIconKey = keyof typeof ICONS;

/** Union of every Iconify name registered in the library. */
export type VuLibraryIconName = (typeof ICONS)[VuLibraryIconKey];
