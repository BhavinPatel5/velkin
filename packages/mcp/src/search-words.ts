/**
 * What people call a component when they do not know its name: phrases, separated by commas. A phrase
 * counts when all its words are in the request, in any order and form. Leave out words that the name
 * already has.
 */
export const COMPONENT_WORDS: Readonly<Record<string, string>> = {
  /* Actions and menus */
  button: "click, submit, cta, call to action, save, primary action",
  "button-group": "segmented control, choose view, joined buttons",
  "chip-group": "filter chips, tags, quick filters",
  "command-palette": "ctrl k, cmd k, search for commands, spotlight, quick search, jump to",
  "context-menu": "right click, long press menu",
  dropdown:
    "menu, three dots, more actions, kebab, row actions, overflow menu, account menu, action list, edit delete, options per row, actions per row",
  menubar: "file edit view, desktop menu, application menu",
  speeddial: "floating action button, fab, floating button, floating plus",
  toolbar: "formatting controls, tools",
  "action-bar": "bulk actions, selected rows, multi select actions, batch",

  /* Navigation and layout */
  "app-layout": "app shell, app frame, sidebar, two column, admin layout, page layout",
  appbar: "header, top bar, page header, title bar",
  breadcrumb: "where am i, path, trail, hierarchy navigation",
  "nav-panel":
    "sidebar, side menu, side navigation, collapsible menu, main menu, left navigation, left menu, sidebar links, navigation icons, links on the side",
  navbar: "header, top navigation, website menu, site header, logo menu, hamburger",
  pagination: "next page, pages of results, pager, page numbers, load more, more pages",
  steps: "wizard, stepper, multi step, several steps, step by step, onboarding progress",
  tab: "segmented control, switch between views, sections, switch view",
  toc: "table of contents, on this page, outline",
  "split-pane": "resizable, two panes, two column resizable, side by side",
  "scroll-shadow": "fade edges, scrollable area",
  divider: "separator, line between, horizontal rule, hr tag",
  link: "hyperlink, anchor, url",

  /* Choosing and typing */
  input:
    "text field, text box, textbox, textarea, email, password, first name, search field, search box, comment, multi line text, enter amount, amount of money, type name, type email, number field, card number, type number, address, postal code, zip code, internal notes, add note",
  form: "validation, submit data, contact form, form fields",
  fieldset: "group of fields, form section, form group",
  combobox:
    "select, dropdown list, autocomplete, typeahead, pick country, choose from list, long list, options, multi select, searchable list, choose option, assign person, while typing, pick city",
  checkbox: "accept terms, agree, consent, tick, yes no, remember me",
  "checkbox-group": "choose several, multiple options, select all that apply",
  radio: "choose one, single choice",
  "radio-group":
    "choose one, one of, single choice, small medium large, choose between, shipping method, payment method",
  switch:
    "toggle, onoff, turn on, turn off, enable, disable, enabled, preference, turn emails off, opt in, opt out",
  slider: "volume, brightness, zoom level, opacity, drag value",
  range: "min max, price filter, price range, between two values",
  counter:
    "quantity, stepper, plus minus, number field, numeric field, increase decrease, amount of items, how many, number of guests, number of items",
  rating: "stars, star, review score, feedback score, reviews",
  otp: "one time code, verification code, sms code, 2fa, two factor, confirmation code, 6 digit",
  "phone-input": "phone number, telephone, mobile number, country code",
  serial: "license key, serial number, activation code, product key",
  "number-pad": "pin code, keypad, enter pin, passcode, pin entry, pin",
  "file-picker":
    "upload, drop files, dropzone, attach, attachment, choose file, import file, drag files, csv, import csv, add photo, photo upload, drop photo, drop here",
  "date-picker":
    "date, choose day, date range, due date, deadline, birthday, birth date, start date, end date, date and time, arrival departure, check in check out, when, set time, choose time",
  "date-field": "type date, birthday, birth date",
  "date-calendar": "inline calendar, month grid, choose day",
  "color-picker": "colour, pick color, choose color, brand color",
  "color-swatch-picker": "preset colors, choose palette, label color",
  "emoji-picker": "smiley, emoticon",
  "wheel-picker": "ios picker, scroll picker, time wheel, alarm time, set time, choose time",
  "advanced-filter": "query builder, filter conditions, filter rules, complex filter",
  "rich-text-editor":
    "wysiwyg, bold italic, bold, format text, blog post, write article, write notes, document editor",
  "text-editor": "font size, style text",
  "mic-selector": "microphone",

  /* Showing data */
  table:
    "rows columns, list of orders, list of invoices, list of customers, list of users, list of products, sortable list, records, orders, invoices, recent orders, spreadsheet view",
  "data-table":
    "data grid, datagrid, thousands of rows, inline editing, edit cells, group rows, large table, excel",
  "data-iterator":
    "infinite list, large list, virtual list, card grid, product grid, product list, load more, infinite scroll",
  list: "menu of options, selectable rows, contacts",
  card: "tile, box, product card, panel, container",
  accordion:
    "faq, questions answers, frequently asked, collapse, collapsible, expand, show more text, expandable",
  chip: "tag, label, pill, order state, order status, category label, colored label, status label, filter by state, paid, overdue, pending, active, inactive, blocked, mark as, state of",
  badge:
    "count, number on icon, dot, unread, red dot, notification count, new marker, cart icon, items in cart",
  avatar: "profile picture, user photo, user image, initials, profile photo",
  "avatar-group": "team members, participants, stacked users, who is assigned",
  stat: "kpi, kpis, metric, metrics, key figure, big number, total, number card, statistics",
  "number-value": "currency, format price, format number, percent, price",
  meter: "storage used, quota, percent of limit, capacity, usage limit, used of, password strength",
  progress: "percent done, upload progress, how far, completion, loading bar, percentage",
  timeline:
    "history, what happened, activity feed, activity log, events in order, audit log, tracking, changelog, order tracking, steps of a delivery, time stamps",
  tree: "folders, folder structure, file explorer, nested list, categories nested, hierarchy",
  carousel: "slider images, slideshow, gallery, image slider, testimonials, swipe through",
  image: "picture, photo, responsive picture",
  icon: "symbol, pictogram, svg",
  video: "movie, player, watch",
  "audio-player": "music, podcast, sound, song",
  "file-viewer": "preview pdf, pdf, open document, preview document, preview file",
  "model-viewer": "3d, glb, gltf, product in 3d",
  map: "locations, store locator, show address, geo, places nearby, delivery route, near me, where are, live location, track drivers",
  "code-block":
    "code snippet, show code, source code, syntax highlighting, code sample, code example",
  "code-diff": "compare versions, compare code, what changed in code",
  "code-editor": "edit code, ide, write code",
  kbd: "shortcut, hotkey, keyboard keys",
  draw: "barcode, qr code, print label, label designer, sticker",
  flow: "workflow, node editor, connected nodes, automation builder, diagram, flowchart, process",
  kanban: "board, task board, cards between columns, trello, pipeline stages, sales pipeline",
  scheduler:
    "appointments, booking, bookings, week view, event calendar, calendar events, shifts, meetings, reservations, agenda, google calendar, reservations calendar, plan meetings, week plan",
  "scheduler-timeline": "resource planning, gantt, room planning, staff planning, shift plan",

  /* Charts */
  "line-chart":
    "over time, trend, growth, sales chart, revenue chart, development, per month, per day, graph, area chart, history of values, time series, monthly, monthly income, per week, visitors",
  "bar-chart":
    "compare, comparison, ranking, per category, per country, per store, histogram, column chart, top products, graph, biggest, by group, income chart, per month",
  "pie-chart":
    "share, share of, parts of whole, donut, doughnut, breakdown, proportion, distribution, percentage of, by age",
  "combo-chart": "bars and line, two measures",
  "gauge-chart": "speedometer, dial, needle, score",
  "heatmap-chart": "busy hours, activity per day, by hour and weekday, correlation",
  "funnel-chart": "conversion, drop off, sales stages, checkout steps lost, from visit to purchase",
  "scatter-chart": "correlation, bubble chart, relation between two values",
  "radar-chart": "spider chart, skills, compare several measures",
  "tree-chart":
    "org chart, organization chart, organisation, family tree, reporting lines, hierarchy",
  "treemap-chart": "disk usage, budget by department, portfolio",
  "sankey-chart": "flows, money flow, energy flow, where visitors go",
  "candlestick-chart": "stock price, stocks, trading, crypto price, ohlc",
  "boxplot-chart": "quartiles, outliers, spread",
  sparkline: "mini chart, small chart, trend in table, inline chart",

  /* Overlays, messages and waiting */
  dialog:
    "modal, popup, pop up, popup window, confirm, confirmation, are you sure, before deleting, lightbox, ask first, really, really want, double check, before leaving, unsaved changes, unsaved edits, enlarge photo, bigger photo, ask before, before emptying",
  drawer:
    "slide in, slide out, slides in from, side panel, bottom sheet, sheet, offcanvas, details panel, quick view, filters in a panel, filter panel, panel on the side",
  popover: "floating panel, small form on click, bubble, flyout",
  tooltip:
    "hint on hover, hover, info on hover, help text, explain icon, explain button, explain, what does",
  "hover-card": "hover, info on hover, preview on hover, user card on hover, link preview",
  alert:
    "error message, warning, banner, info box, callout, form error, failed, could not be saved, maintenance notice, problem",
  "notification-provider":
    "toast, snackbar, saved, success message, it worked, message that saving worked, copied, undo message, flash message, confirmation that, was sent, has been sent, link copied, disappears by itself, message that disappears",
  "empty-state":
    "nothing here, no results, no data, nothing found, nothing yet, zero results, first use, blank state, nothing, finds nothing, first time, without any, no projects",
  skeleton:
    "loading placeholder, placeholder, shimmer, while loading, ghost loading, content loading",
  "skeleton-loader": "loading placeholder, swap when loaded",
  spinner: "loading, waiting, busy, loader, activity indicator",
  overlay: "backdrop, dim page, cover, block page",
  tutorial:
    "tour, guided tour, product tour, walkthrough, onboarding tour, coach marks, feature introduction, new users",

  /* Theme */
  "theme-switcher": "dark mode, light mode, night mode, dark light",
  "theme-provider": "brand colors, design tokens, theming",
  "config-provider": "global defaults, default props",

  /* AI */
  "ai-chat":
    "assistant, chatbot, chat bot, ask ai, copilot, support bot, chat with ai, gpt, llm, claude, answers questions, questions ai, ask questions, bot",
  chat: "messenger, conversation, direct messages, messaging, support chat, group chat, talk to",
  "chat-composer":
    "prompt box, message box, prompt field, prompt input, ask anything, type message, send message, write message",
  "chat-history": "past conversations, previous chats",
  "chat-markdown": "markdown, streamed answer, render markdown",
  "model-selector": "choose model, switch model",
  "usage-chart": "tokens, api usage, spend per day",
  "voice-input": "dictate, speech to text, record voice, voice message",
  citation: "source, footnote, reference",
  "terminal-output": "command output, console log, build log, logs",
};
