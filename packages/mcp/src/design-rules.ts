/**
 * How to use each component well: when to pick it, what goes in it and what to leave out.
 * Written for people and agents who build apps. What a component paints or does by itself is not a rule
 * here; the maintainers' version with those details is scripts/design-composition/rules.mjs.
 *
 * Text in backticks is checked by test/design-rules.test.ts: a `vu-*` tag or event, a `--vu-*` token, a
 * slot, or a prop with an allowed value, of this component or of another one named in the same rule.
 */
export const COMPONENT_DESIGN_RULES: Record<string, readonly string[]> = {
  /* Actions */
  button: [
    'At most one `color="primary"` button per page section, card or dialog. Give the others `variant="soft"`, `variant="outline"` or `variant="ghost"`.',
    'Use `color="danger"` only for an action that destroys something, and never as the suggested choice.',
    "The label is a specific verb in Title Case: “Save Changes”, not “OK” or “Submit”. While the action runs set `loading` and keep the label.",
    "In a dialog or form the primary button comes last; in a toolbar it comes first.",
    "`iconOnly` needs a `label`; add a `vu-tooltip` when the icon is not obvious. To go to another page use a `vu-link`.",
  ],
  "button-group": [
    "For 2 to 5 related actions of equal weight, such as Reply, Reply All, Forward. Keep the primary action out of the group.",
    "Do not use it to switch between views: that is a `vu-tab`.",
  ],
  chip: [
    'The label for a state in a table, list or card: `variant="soft"` with a status `color` and one or two words (“Paid”, “Overdue”). Use the same color for the same state everywhere.',
    "Also for tags, filters and chosen values. An action is a `vu-button`; a number on an icon is a `vu-badge`.",
    "Set `closable` only when the user can really remove it.",
  ],
  "chip-group": [
    'Use `selection="single"` for one choice and `selection="multiple"` for filters. Beyond about ten choices use a `vu-combobox`.',
    "Let the chips wrap; never put them in a row that scrolls sideways.",
  ],
  badge: [
    "A count or dot on the corner of an icon, avatar or button. For the state of a row or record use a `vu-chip`.",
    "Never interactive, and at most two words. Use `dot` when there is something new but the number does not matter.",
  ],
  speeddial: [
    "At most one per page, for up to five quick actions on a canvas or a phone screen. More actions belong in a `vu-dropdown`.",
    "Do not use it when the page header already has a primary button for the same action.",
  ],
  "theme-switcher": ["Place it at the end of the header or in the settings page, once per app."],
  toolbar: [
    "Controls of one size, grouped by task with a `vu-divider` between groups, the most used first.",
    "Icon-only controls each need a label. When everything must stay on one row, put a `vu-adaptive-bar` inside.",
  ],
  "action-bar": [
    "Show it only while rows or cards are selected: two to four small actions, the destructive one last. It is not for actions of the page.",
    "Clear the selection on `vu-clear`. `vu-data-table` has its own bar.",
  ],

  /* Fields */
  input: [
    "Always set `label`. The `placeholder` is an example value, never the label, and help that must stay visible goes in `hint`.",
    "Stack fields in one column with `--vu-space-4` between them. Set `block`, so all fields share both edges; leave it out only for a short value, such as a postal code.",
    "Say how to fix the problem in the error: “Enter a date after today”, not “Invalid”.",
    'For several lines use `type="textarea"`. Set `autocomplete` for personal data such as a name, email address or password, so the browser can fill it in.',
  ],
  otp: [
    "One per screen, with a way to send the code again below it. Set `length` to the real code.",
  ],
  serial: [
    "For product keys and license codes that people copy from somewhere; for a sign-in code use `vu-otp`.",
  ],
  counter: [
    "For small amounts that change by a few steps, such as guests or items. For any other number use a `vu-input`.",
  ],
  combobox: [
    "For one choice from more than about five options; with fewer use a `vu-radio-group`, so every option is visible.",
    "Set `searchable` for more than about ten options, and `multiple` only when several answers make sense.",
  ],
  "date-field": [
    "For a date the user knows and types, such as a birthday. To choose from a calendar use `vu-date-picker`.",
  ],
  "date-picker": [
    'For a period use one picker with `mode="range"`, not two pickers.',
    "Use `inline` only when choosing the date is the main task of the page.",
  ],
  "date-picker-layout": [
    "A building block for your own picker; for a form field use `vu-date-picker`.",
  ],
  "date-calendar": [
    "Shows dates or lets the user pick one on the page itself; for a form field use `vu-date-picker`.",
  ],
  "color-picker": [
    "Offer the brand colors as `swatches`, so most users never need the full picker.",
  ],
  "color-field": [
    "For exact color values. Put the fields for the channels of one color side by side.",
  ],
  "color-swatch": [
    "Set `colorName` and show the name beside it: color alone does not say which one it is.",
  ],
  "color-swatch-picker": [
    "For a short fixed set of colors. For any color at all use a `vu-color-picker` beside it.",
  ],
  "file-picker": [
    "Say which types and what size are allowed before the user picks, and set `accept` and `maxSize` to match.",
    "Show upload errors in the list next to the file, not only in a notification.",
  ],
  "text-editor": [
    "For short styled text. For documents with headings, links and images use `vu-rich-text-editor`.",
  ],
  "rich-text-editor": [
    "Offer only the formats the content can use: shorten `toolbar` for comments, keep the full set for documents.",
  ],
  form: [
    "One column of at most 40rem. The form already puts `--vu-space-4` between its fields; set `block` on every `vu-input` and other field, and group long forms into sections with a `vu-fieldset` each.",
    "Actions sit at the end, the primary one last. Keep the submit button enabled and show what is wrong; while the form is sent, set `loading` on that `vu-button`.",
    "Ask only for what you need now, and mark the few optional fields instead of all the required ones.",
    'A submit button outside the form, such as in a summary next to it, is a `vu-button` with `type="submit"` and the id of the `vu-form` as `form`.',
  ],
  fieldset: [
    "One subject per fieldset, named by its `legend`, with a `description` only when the legend is not enough.",
    'Keep `variant="ghost"` inside a card or another panel. Use `columns` only for short fields that belong together, such as city and postal code. Fields start at the edge with their own width, so give a layout element of your own inside the full width.',
  ],
  checkbox: [
    "For a choice that takes effect when the form is saved, or for agreeing to something. For a setting that takes effect at once use a `vu-switch`.",
    "Write the `label` so that checked means yes: “Send me updates”, not “Do not send updates”.",
  ],
  "checkbox-group": [
    "Name the group with `label` or `legend`. Stack the options; a row only suits three or fewer short ones.",
  ],
  radio: ["Only inside a `vu-radio-group`."],
  "radio-group": [
    "For one choice from 2 to 5 options that should all be visible. With more options use a `vu-combobox`; for yes or no use a `vu-checkbox`.",
    "Preselect the most common option when there is a safe one.",
  ],
  switch: [
    "For a setting that takes effect at once, without a Save button. In a form that is saved use a `vu-checkbox`.",
    "The `label` names what is on (“Email alerts”) and does not change with the state. In a list of settings the switch is at the end of the row.",
  ],
  slider: [
    "For a value where the feel matters more than the exact number, such as volume. For an exact number use a `vu-input`.",
  ],
  range: [
    "For a lower and an upper limit, such as a price filter. Show the values and use steps that people think in.",
  ],
  rating: [
    "Keep five icons unless the scale is well known. Set `readonly` for a result and write the number beside it.",
  ],
  "wheel-picker": [
    "For short ordered lists on touch screens, such as times. On a desktop form use a `vu-combobox`.",
  ],
  "number-pad": ["For PIN and amount entry on touch screens. On a desktop form use a `vu-input`."],
  "phone-input": [
    "Set `defaultCountry` from what you know about the user, and `preferredCountries` for your main markets.",
  ],
  "emoji-picker": [
    "Show it in a `vu-popover` next to the field or message it belongs to, not permanently on the page.",
  ],

  /* Navigation and structure */
  "app-layout": [
    'The frame of an app with a sidebar: places to go in `slot="sidebar"`, details about the current item in `slot="aside"`. The page must make sense without the aside.',
    "Put a button that opens the sidebar in the header, because the sidebar is closed on narrow screens.",
    "Keep the header one bar high. Separate the areas with the built-in lines, not with shadows or cards.",
  ],
  appbar: [
    'One per page: name or logo in `slot="start"`, at most three actions in `slot="end"`, the rest in a `vu-dropdown`.',
  ],
  navbar: [
    "For websites with 3 to 6 main pages. For an app with many places use a `vu-nav-panel` in a `vu-app-layout`.",
    'At most one filled button, in `slot="append"`.',
  ],
  menubar: [
    "For desktop-like apps with many commands. For the pages of a website use a `vu-navbar`.",
  ],
  "nav-panel": [
    "Every row has an icon and a short noun. Give each item its own `value`; the one that equals `value` of the panel is the current page. Group more than about seven rows under headings.",
    "Two levels at most. Use `collapsed` to give the page more room, not as the first thing users see.",
  ],
  tab: [
    "For 2 to 5 views of the same content, with labels of one or two words. Tabs never perform an action or lead to another page.",
    "Show the content of the selected tab below the `vu-tab`: a `vu-tab-item` holds only its label.",
    "Do not nest tabs in tabs, and do not split a form over tabs when all of it is required: use `vu-steps`.",
  ],
  breadcrumb: [
    "For pages at least three levels deep, above the page title. The last `vu-breadcrumb-item` is `current`.",
  ],
  pagination: [
    "Below the list it belongs to. Leave it out when everything fits on one page. `vu-data-table` has its own `pagination`.",
  ],
  steps: [
    "For 3 to 6 steps that must happen in order. Name each step with a noun or short verb, and show one step at a time.",
    "Keep Back and Continue in the same place on every step; the last one says what happens, such as “Place Order”.",
  ],
  "adaptive-bar": [
    "Order the items by importance, because the last ones move into the menu first.",
  ],
  tree: [
    "For real hierarchies such as folders. For two fixed levels of navigation use a `vu-nav-panel`.",
  ],
  accordion: [
    "For detail that readers can skip, such as questions and answers. Never hide something everyone needs or an error in it.",
    "Titles say what is inside. Do not put an accordion in an accordion.",
  ],
  divider: [
    "Separate with space first; add a line only when space is not enough. Use `inset` between rows of a list.",
  ],
  toc: [
    "One per page, beside long content with at least three headings, and at most three heading levels.",
  ],
  link: [
    "A link goes somewhere; an action is a `vu-button`. The text says where it goes, never “click here”.",
    'Keep the underline in running text. `underline="hover"` and `underline="none"` are for menus, footers and lists of links.',
    "Set `external` when it leaves your site.",
  ],

  /* Overlays */
  dialog: [
    "For one short task or decision that must interrupt. For long forms use a page or a `vu-drawer`; for a small set of controls use a `vu-popover`.",
    'To confirm something destructive set `alert`: the title asks the question (“Delete this project?”), one sentence says what is lost. Its buttons, each a `vu-button` with `variant="ghost"`, are Cancel and the verb with `color="danger"`. They have room for about 12 characters, so the verb alone is enough (“Delete”): the title already names the thing.',
    'Buttons go together in one element with `slot="footer"`: Cancel first, the primary action last, two in total where possible. Never open a dialog from a dialog, except to confirm.',
  ],
  drawer: [
    "For details or a longer form while the page stays visible behind it, and for navigation on phones.",
    'On phones use `side="bottom"` for short choices. Buttons go in `slot="footer"`, so they stay visible while the content scrolls.',
    "The submit button in the footer is outside the `vu-form`: give the form an id, and the `vu-button` that id as `form`.",
  ],
  popover: [
    "For a few controls that belong to the element that opened it. It has no Save button: changes apply at once.",
    "Text only belongs in a `vu-tooltip`; a list of actions belongs in a `vu-dropdown`.",
  ],
  tooltip: [
    "One short line that names an icon or explains a term. Never essential information, because touch users do not see it.",
    "No links or buttons inside: use a `vu-hover-card` or `vu-popover`.",
  ],
  "hover-card": [
    "A preview of what a link or name leads to. Everything in it must also be on the page behind the link.",
  ],
  dropdown: [
    "For a list of actions or one quick choice. Group by task with a `vu-divider`; destructive actions go last.",
    "Never put form fields or long text in it: use a `vu-popover`. Keep it to about ten rows.",
  ],
  "dropdown-item": [
    'Labels are verbs in Title Case. Give every row in a group an icon, or none. Use `color="danger"` for the destructive row.',
  ],
  "context-menu": [
    "A shortcut to actions that are also visible elsewhere, because many users never find it. The most common first, Delete last.",
  ],
  notification: [
    "Confirms that something happened, in a few words (“Project saved”). At most one action, such as Undo.",
    "Never for errors the user must fix: show those with a `vu-alert` or on the field.",
    "Queue one with the notify function that comes with the component, or with `addNotification`. Both take the title, the color, how long it stays and one action.",
  ],
  "notification-provider": ["Render it once, around the app, and keep one `position` everywhere."],
  overlay: [
    "A building block for your own full-screen layer. For ordinary tasks use a `vu-dialog` or `vu-drawer`.",
  ],
  tutorial: [
    "Three to five short tips for new users, one at a time, and always possible to skip. It does not replace a clear `vu-empty-state`.",
  ],

  /* Feedback */
  alert: [
    "For a message that stays until it is solved, placed above the content it is about. One per place, with at most one action.",
    '`heading` says what happened, `message` says what to do. `color="danger"` is for errors, `color="warning"` for risks, `color="success"` for results.',
  ],
  progress: [
    "Use it when a wait has a known length, with the value beside it. For an unknown short wait use a `vu-spinner`.",
  ],
  spinner: [
    "For waits under about ten seconds inside a button or panel. When a page or list loads use a `vu-skeleton` instead.",
  ],
  skeleton: [
    "Copy the shapes and sizes of the content that will appear, so nothing moves when it arrives. Never show it for an empty result.",
  ],
  "skeleton-loader": [
    "Build the placeholder with the same grid and gaps as the content in the default slot.",
  ],
  "empty-state": [
    "The heading says what is empty, the description says what to do next, and there is one button to do it. Every list, table and search result needs one.",
    "A search without results offers to clear the filters. A failure is a `vu-alert`, not an empty state.",
  ],
  meter: [
    "For a level within a range, such as storage used. For a task that moves towards done use `vu-progress`.",
    "Keep the value visible, so the color never carries the meaning alone.",
  ],

  /* Content and data */
  card: [
    "For items that stand on their own, such as products or projects. Do not wrap every section of a page in a card, and never put a card in a card.",
    'A card is either one target (`interactive`) or holds controls, never both. At most one primary button, in `slot="footer"`.',
    'Cards in a row share one `variant`, one `size` and the same order of content. A photo goes in `slot="media"`.',
  ],
  list: [
    "For rows of one kind with a title and a few details. To compare values across rows use a `vu-table`.",
  ],
  listitem: [
    'One line for the title, one muted line for details in `slot="hint"`. At the end one thing only: a value, a `vu-switch` or a chevron.',
    "The whole row is the target. Put extra actions in one `vu-dropdown` instead of a row of icons.",
  ],
  table: [
    "For up to a few hundred plain rows. Filters, grouping, editing or resizing need a `vu-data-table`.",
    "Text aligns to the start, numbers and money to the end, all with the same number of decimals.",
    "Show a state as a `vu-chip`. The render function of a column takes a Lit template, also in React and Vue: install lit, import the chip element itself, and write attributes in lower case.",
    "Show the 4 to 7 columns people compare and leave the rest for the detail page. Set `stacked` for narrow screens.",
    "Do not combine `striped` with other row colors, and do not put the table in a second bordered box.",
  ],
  "data-table": [
    "For large sets that people sort, filter, group or edit. For a short plain list use a `vu-table`.",
    "Turn on only the features the task needs: `searching` and `sorting` first, the rest when someone asks for it.",
    'Text aligns to the start, numbers to the end, states are a `vu-chip`. Fill `slot="empty"` with what to do next.',
    "Put the actions of a row in one `vu-dropdown` in the last column.",
  ],
  "data-iterator": [
    "For a searchable grid or list of cards. Use the same card for every item, and show a real empty state.",
  ],
  "advanced-filter": [
    "For expert users of large sets. Offer a few `vu-chip` filters first and keep this behind a button.",
  ],
  stat: [
    "One figure each, with a short `label`. Put 3 or 4 in a row at the top of a dashboard, not more.",
    "Give the figure a context: `change` with `trend` and a `description` such as “vs last month”. Set `inverted` when a rise is bad, as for costs.",
    'Inside another panel use `variant="ghost"`. A trend line goes in `slot="chart"` as a `vu-sparkline`.',
  ],
  "number-value": [
    'Use it for every amount, percentage and large number, so they follow the language of the page. `notation="compact"` suits headlines, not tables.',
    "A missing number is a dash, not a zero.",
  ],
  kanban: [
    "For work that moves through 3 to 6 stages. Give narrow screens a list instead of many columns.",
  ],
  "kanban-column": [
    "Short stage names, in the order the work moves. Show an empty column with a hint, not hidden.",
  ],
  "kanban-card": [
    "The title and at most three details, such as person, date and priority. Everything else opens with the card.",
  ],
  scheduler: [
    "For events that people plan and move. To pick one date use a `vu-date-picker`; for a list of past events use a `vu-timeline`.",
    "Offer only the `views` people need, usually week and month. It is 44rem high: set its block size when it should fill the page.",
    "A click only selects (`vu-select`). To open an appointment in your own drawer cancel `vu-editor-open`, or listen to `vu-activate`.",
  ],
  "scheduler-timeline": [
    "For comparing several people or rooms over time. For one person's calendar use a `vu-scheduler`.",
  ],
  carousel: [
    "Only for images or items of equal value that people may skip. Never for important messages or for features that people should compare.",
    "Leave `autoplay` off.",
  ],
  avatar: [
    "For people and teams, not for decoration. Set the name, so initials appear when there is no photo.",
  ],
  "avatar-group": ["Set `max` to 4 or 5, and let the rest open the full list."],
  image: [
    "Set `alt` to what the picture shows, or to an empty text when it is decoration. Give all images in a row one ratio.",
  ],
  video: ["Always set a `poster`. Do not use `autoplay` with sound."],
  "audio-player": [
    '`layout="compact"` suits lists and messages, `layout="card"` a page about one recording.',
  ],
  waveform: [
    "For recordings and voice messages. It already seeks, so do not add a slider beside it.",
  ],
  timeline: [
    "For history in one order, oldest or newest first. A form with several steps uses `vu-steps`.",
    'Keep `layout="start"`; `layout="alternate"` only suits wide pages with little text.',
  ],
  "timeline-item": [
    'A short heading, a short time and one or two lines. Leave `status` empty for plain history; at most one item is `status="active"`.',
  ],
  "scroll-shadow": [
    "For long content in a panel of fixed height. Do not let a page scroll inside a page.",
  ],
  icon: [
    "One icon family in one style: either all outlined or all filled. Use an icon only where it helps to find something, not beside every heading.",
    "Never use emoji as interface icons. An icon that carries meaning needs a `label`.",
  ],
  "file-viewer": [
    "Show a preview and the file name. The grid suits images, the list suits documents.",
  ],
  "model-viewer": ["Set a `poster`, so there is something to see while the model loads."],
  map: [
    "One map per page, large enough to be useful. Show the same places in a list beside it, for people who do not use the map.",
    'Keep `gestures="cooperative"` unless the map fills the screen.',
  ],

  /* Charts */
  "line-chart": [
    "For a change over time. Compare at most four or five lines; for more, show the others in gray or in small separate charts.",
    "The `heading` says what is measured, with the unit. Leave the series colors to the theme.",
    "Use `area` for one series or a stack, not for several lines that cross.",
  ],
  "bar-chart": [
    'For comparing categories. Sort by value unless the order has a meaning, and use `orientation="horizontal"` for long names or more than about eight bars.',
    "Bars start at zero. Leave the series colors to the theme; do not give each bar its own color.",
  ],
  "pie-chart": [
    "Only for shares of a whole with 2 to 5 parts. For anything else use a `vu-bar-chart`.",
  ],
  "combo-chart": [
    "For amounts with one related line. For measures in different units set `index`; there is no second axis.",
  ],
  "scatter-chart": [
    "For the relation between two measures. At most three series, and name both axes.",
  ],
  sparkline: [
    "For the shape of a trend beside a number in a `vu-stat` or table row. When exact values matter use a `vu-line-chart`.",
  ],
  "radar-chart": [
    "For 5 to 8 measures on the same scale and at most three series. For exact comparison use a `vu-bar-chart`.",
  ],
  "radial-chart": [
    "For progress of a few goals, at most six rings. For exact comparison use a `vu-bar-chart`.",
  ],
  "gauge-chart": [
    "For one live value with known limits. On a dashboard with several figures use a `vu-stat` or `vu-meter`.",
  ],
  "funnel-chart": [
    "For stages that people pass in order, 3 to 6 of them, each a part of the one before.",
  ],
  "heatmap-chart": [
    "For a pattern over two categories, such as weekday and hour. Turn on `withValues` only for small grids.",
  ],
  "candlestick-chart": [
    "Only for prices with open, high, low and close. For one value per day use a `vu-line-chart`.",
  ],
  "boxplot-chart": [
    "For the spread of values, for readers who know statistics. For everyone else show the median in a `vu-bar-chart`.",
  ],
  "treemap-chart": [
    "For parts of a whole with many items or two levels. Limit `maxDepth` to what can be read.",
  ],
  "sunburst-chart": [
    "For shares in a hierarchy with two or three levels. For many small parts use a `vu-treemap-chart`.",
  ],
  "sankey-chart": [
    "For amounts that flow between stages. Combine small flows, so the bands can be followed.",
  ],
  "tree-chart": [
    "For structures such as an organization. When size matters use a `vu-treemap-chart`.",
  ],
  "usage-chart": ["For the use of an allowance per period, near the plan or billing details."],

  /* Editors on a canvas */
  flow: [
    "The canvas fills its area and tools float above it. Use the same shape and color for the same kind of node.",
  ],
  "flow-node": [
    "A short title and one line of detail; the settings of a node open in a `vu-drawer` or side panel.",
  ],
  "flow-toolbar": ["At most eight icon buttons, each with a `vu-tooltip`."],
  draw: ["It has no tool palette: set `tool` from your own `vu-toolbar`."],
  "image-markup": [
    "Open it in a `vu-dialog` or on its own page, so the picture gets the room it needs.",
  ],

  /* Theme */
  "theme-provider": [
    "One around the app. Change the look with `theme` only: one brand color, corners, density and fonts. Do not override colors per component.",
  ],
  "config-provider": [
    "For defaults that hold for the whole app, such as one size for all fields, instead of repeating props.",
  ],

  /* AI chat */
  "ai-chat": [
    'The full chat for an assistant. Put a `vu-chat-welcome` in `slot="empty"` and a `vu-chat-composer` in `slot="composer"`.',
    'It already has Stop and Regenerate: do not add them again. Remove the `slot="suggestions"` content while an answer is `streaming`.',
    "Give messages and composer the same `size`, and limit the thread to about 48rem, so lines stay readable.",
  ],
  chat: [
    "For conversations between people, or for your own assistant layout. The thread scrolls by itself, so do not put it in a second scroll area.",
    "The header holds the title and at most three icon buttons.",
  ],
  "chat-message": [
    'Use `from="assistant"` for answers and `from="user"` for the user. Do not add bubbles, borders or colors of your own.',
    "Show avatar and name only on the first of several messages by one sender.",
  ],
  "chat-message-actions": [
    "Under answers only, in the same order on each, with at most six buttons.",
  ],
  "chat-markdown": ["Put it straight into the `vu-chat-message`, without a card around it."],
  "chat-composer": [
    "Always at the bottom of the thread. Send is the only filled button.",
    'At most one “+” menu in `slot="start"` and three small controls in `slot="end"`, such as mode, model and voice.',
  ],
  "chat-attachment": ["Set `closable` while the message is being written, not after it is sent."],
  "chat-welcome": [
    "One friendly line, one line on what the assistant can do, and 2 to 4 starting points.",
  ],
  "chat-prompts": ["Two to four real tasks from your product, only while the chat is empty."],
  "chat-suggestions": [
    "Two to four follow-ups of a few words, shown after the answer is complete.",
  ],
  "chat-branch": ["Show it only when an answer has more than one version."],
  "chat-conversations": ["Newest first, with one line of preview. One New button in the header."],
  "chat-history": ["In the sidebar, grouped by date. Titles only, without previews or icons."],
  "chat-reaction": [
    "For feelings between people. To rate an answer use `vu-chat-message-actions`.",
  ],
  "chat-reactions": ["A few under a message, never a full picker."],
  "chat-reasoning": [
    "Above the answer and closed by default. It holds text or a `vu-chat-thought-chain`, never controls.",
  ],
  "chat-thought-chain": [
    "Only steps that mean something to the user, at most one active. Put long ones in a `vu-chat-reasoning`.",
  ],
  "chat-tool": [
    "One row per call, closed by default. Ask for approval here and not in a `vu-dialog`.",
  ],
  "chat-typing": ["Only until the first words arrive, never beside an answer that is streaming."],
  "chat-sources": ["Under the answer, numbered like the `vu-citation` elements in the text."],
  citation: ["Directly after the statement it supports, not collected at the end of a paragraph."],
  "chat-question": [
    "For a decision the assistant needs. Two to four clear options, with the suggested one first.",
  ],
  "plan-review": [
    "Three to eight steps of one line each. Approving is the only primary action in the thread.",
  ],
  "agent-progress": [
    "Names of steps that the user understands, not internal function names.",
    'Use `variant="plain"` inside a message or panel, `variant="card"` on its own.',
  ],
  "agent-sessions": ["In a sidebar or its own page, the running ones first."],
  "session-status": ["One per window, above the composer or in the `vu-status-bar`."],
  "text-shimmer": [
    "For one short live label such as “Thinking…”. Never for text to read or more than once per view.",
  ],
  "turn-error": [
    "In the thread where the answer would be, not as a notification. Offer Retry and at most one other action.",
  ],
  checkpoint: ["Quiet lines between messages, only at points that are worth going back to."],
  "message-queue": ["Directly above the composer. It hides itself when empty."],
  "prompt-navigator": ["Only for long threads, at the end edge."],
  "composer-menu": [
    "First control in the `vu-chat-composer`. Common actions on top, one level of submenus.",
  ],
  "mode-picker": ["Two to four modes, from most to least supervised. Mark the risky one."],
  "model-selector": [
    "Say in a few words what each model is good at. Hide it when there is no real choice.",
  ],
  "context-chip": ["Above the text while writing, with `closable`. In a sent message without it."],
  "context-meter": [
    "Small, in the composer or `vu-status-bar`. Most users only need it when it is nearly full.",
  ],
  "voice-input": [
    "Beside Send in the `vu-chat-composer`. Let the user check the text before it is sent.",
  ],
  "voice-visualizer": ["One per conversation. It is not a button: put the controls beside it."],
  "mic-selector": ["Say why you need the microphone before the browser asks."],
  "region-select": ["Turn it on with a clear button and off after one selection."],
  "artifact-panel": ["Beside the thread, never over it; on narrow screens in a `vu-drawer`."],

  /* Developer tools */
  "activity-bar": [
    "At most seven views; account and settings go in `endItems`. Only for tools with several side panels.",
  ],
  "status-bar": [
    "State of the workspace at the start, of the file at the end. Color the bar only for a state of the whole app.",
  ],
  "status-item": ["One word or number. Set `description` when the label is only a number."],
  "document-tabs": ["For open files that users close again. For fixed views use a `vu-tab`."],
  "split-pane": ["Set `min`, so no side becomes unusable. Nest two levels at most."],
  "code-block": [
    "Set `language`, and `filename` when it is a file. Inside a panel use `plain`, so there is no box in a box.",
  ],
  "code-diff": ['`view="split"` needs a wide panel; keep `view="unified"` elsewhere.'],
  "code-editor": ["For editing code. To only show it use a `vu-code-block`."],
  "terminal-output": [
    "One per command, with long output closed. Ask for approval here and not in a `vu-dialog`.",
  ],
  "terminal-panel": ["At the bottom, below the editor, and closed until it is needed."],
  "file-changes": [
    "The list opens the changes in a `vu-code-diff`. Keep All is the only primary action.",
  ],
  "source-control": ["In a side panel. Commit is the only primary action."],
  "problems-list": ["In the bottom panel, with the number of errors also in the `vu-status-bar`."],
  "search-panel": ["In a side panel. For jumping to a file or command use a `vu-command-palette`."],
  "command-palette": [
    "A shortcut for frequent users: every command must also be reachable without it.",
  ],
  kbd: ["At the end of a menu row or in a tooltip. Never as a button."],
  "preview-panel": [
    "Give it the larger half of the window; use the built-in device widths instead of your own frame.",
  ],
  "integration-list": [
    "Say in one line what each connection is used for. Problems show in the row, with the button that solves them.",
  ],
};

/** Components with nothing to decide: parts that another component explains, or that it sets up itself. */
export const WITHOUT_DESIGN_RULES: readonly string[] = [
  "accordion-item",
  "adaptive-item",
  "agent-progress-task",
  "breadcrumb-item",
  "carousel-item",
  "chat-thought-step",
  "color-area",
  "color-slider",
  "date-month-year-view",
  "date-time-view",
  "flow-context-menu",
  "flow-edge-overlay",
  "scheduler-agenda",
  "scheduler-editor",
  "scheduler-month",
  "scheduler-time-grid",
  "scheduler-year",
  "step-item",
  "tab-item",
];

/** The rules of a component, or undefined when it has none. */
export function getDesignRules(slug: string): readonly string[] | undefined {
  return Object.hasOwn(COMPONENT_DESIGN_RULES, slug) ? COMPONENT_DESIGN_RULES[slug] : undefined;
}
