# Design guidelines

How to turn Velkin components into a page that looks designed. Read this before the first page of an app. The rules of a single component are in `designRules` of `get_velkin_component_docs`.

## Essentials

<!-- Design essentials: start -->

1. **One primary action** per page section, card or dialog: a single `VuButton` with `color="primary"`. Everything else is `soft`, `outline` or `ghost`.
2. **Space comes from the scale.** `--vu-space-2` between related controls, `--vu-space-4` between fields and cards, `--vu-space-8` between sections. Never a value off the scale.
3. **Type comes from the roles.** `font: var(--vu-text-title-xl)` once per page, `title-lg` for sections, `title-md` for cards, `body-md` or `body-sm` for text. Secondary text uses `--vu-color-muted`. No own font sizes.
4. **Color has a meaning.** Only theme tokens: no hex values, gradients or own shadows. Status colors only for a status, always with a word or icon. A state in a table or list is a soft `VuChip`.
5. **Group with space first**, then a `VuDivider`, then a `VuCard`. Never a card in a card, and not every section in a card.
6. **Say exactly what happens.** “Save Changes”, “Add Customer”; never “OK”, “Submit” or “Click Here”. Title Case for buttons, menu items and tabs, sentence case for all other text.
7. **Confirm what cannot be undone** with a `VuDialog` with `alert` that names what is lost. Deleting is `color="danger"`, never the suggested choice.
8. **Design all four states**: loading (`VuSkeleton` in the shape of the content), empty (`VuEmptyState` with one action), error (`VuAlert` with a way to go on) and filled.
9. **Keep it readable**: text at most 65 characters wide, forms in one column of at most 40rem with `block` on every field, one clear start edge for all content.
10. **It works at 375px**, without scrolling sideways, and in light and dark mode. Where people mostly use a phone, the main buttons and fields are `size="lg"` (44px); on other pages the default size is right.
11. **One icon style**, all outlined or all filled, never emoji. An icon-only control has a label and a `VuTooltip`.

<!-- Design essentials: end -->

## Which component

| Need                                                           | Use                                   | Not                              |
| -------------------------------------------------------------- | ------------------------------------- | -------------------------------- |
| One of 2 to 5 options                                          | `vu-radio-group`                      | `vu-combobox`                    |
| One of many options                                            | `vu-combobox` with `searchable`       | a long radio list                |
| On or off, at once                                             | `vu-switch`                           | `vu-checkbox`                    |
| Yes or no in a form                                            | `vu-checkbox`                         | `vu-switch`                      |
| Views of the same content                                      | `vu-tab`                              | `vu-button-group`                |
| Steps in a fixed order                                         | `vu-steps`                            | `vu-tab`                         |
| A short decision                                               | `vu-dialog`                           | `vu-popover`                     |
| Details or a longer form, in context                           | `vu-drawer`                           | a large `vu-dialog`              |
| A few controls for one element                                 | `vu-popover`                          | `vu-dialog`                      |
| A list of actions                                              | `vu-dropdown`                         | a row of icon buttons            |
| “It worked”                                                    | a notification                        | `vu-alert`                       |
| A problem that must be solved                                  | `vu-alert`, or the error of the field | a notification                   |
| State of a record                                              | `vu-chip`                             | `vu-badge`                       |
| Count on an icon                                               | `vu-badge`                            | `vu-chip`                        |
| Up to a few hundred rows, also with a search field and sorting | `vu-table`                            | `vu-data-table`                  |
| Thousands of rows, or rows to edit, group or filter by column  | `vu-data-table`                       | `vu-table` with own controls     |
| One important number                                           | `vu-stat`                             | a chart                          |
| Change over time                                               | `vu-line-chart`                       | `vu-pie-chart`                   |
| Comparison of categories                                       | `vu-bar-chart`                        | `vu-pie-chart`, `vu-radar-chart` |

## Page patterns

A dashboard, a settings page and a pricing page are ready as complete files: `get_recipes` (`operation: "get"`, `id`). Start from those.

**App page.** `vu-app-layout` with a `vu-nav-panel` in the sidebar. The content starts with the page title and, at the other end of the same row, the one primary action. The content follows at once, without a welcome banner.

**Dashboard.** Three or four `vu-stat` in one row, then the one chart that answers the main question over the full width, then a `vu-table` with what needs attention. Two charts side by side at most. Leave out figures that nobody acts on.

**List page.** Title and primary action, then search with a few `vu-chip` filters, then the table. Row actions in one `vu-dropdown`. The empty state repeats the primary action.

**Detail page.** `vu-breadcrumb`, then the name with its state as a `vu-chip` and the actions. The main content is wide, facts about the record are in a narrow column beside it that moves below on phones.

**Schedule page.** Title and one primary action such as New Appointment, then `vu-scheduler` over the full width and the rest of the height. It has its own buttons for today, the date and the view. A row or column per person or room comes from `resources`. A click selects an appointment and a double-click or Enter opens it, in the editor that the scheduler brings or in a `vu-drawer` of your own; keep the state in the event's color and always in words too.

**Settings.** One column of at most 40rem. A `vu-fieldset` per subject. Switches apply at once; other fields share one Save Changes button per section. Dangerous actions are last, in a section of their own.

**Form page.** One column, the fields in the order people think about them, the primary button last. More than about eight fields become sections or `vu-steps`.

**Sign in.** One narrow column in the middle of the page, the logo above it, one primary button over the full width, and links for a forgotten password and a new account.

**Landing page.** One message, one sentence and one primary button at the top, with a real picture of the product. After that each section makes one point. Vary the layout between sections; three equal cards with icons is the pattern that looks generated.

## Text roles

| Role                                       | For                            |
| ------------------------------------------ | ------------------------------ |
| `--vu-text-display`                        | One large figure or page title |
| `--vu-text-title-xl`                       | Page heading                   |
| `--vu-text-title-lg`                       | Section heading                |
| `--vu-text-title-md`                       | Card or dialog heading         |
| `--vu-text-title-sm`                       | Small heading                  |
| `--vu-text-body-md`                        | Text to read                   |
| `--vu-text-body-sm`                        | Interface text                 |
| `--vu-text-label-md`, `--vu-text-label-sm` | Labels                         |
| `--vu-text-caption`                        | Footnote or timestamp          |

Each role sets weight, size, line height and font together. Keep the right element and only change how it looks:

```css
h1 {
  font: var(--vu-text-title-xl);
}
.meta {
  font: var(--vu-text-body-sm);
  color: var(--vu-color-muted);
}
```

## Look at it before you finish

Take a screenshot at 375px and 1280px, in light and dark mode, and check:

- [ ] The most important thing on the page is the first thing you see
- [ ] There is one primary button per section
- [ ] Everything lines up on a few shared edges, and gaps of one kind are equal
- [ ] No card in a card, no line where space is enough
- [ ] Names, numbers and dates are realistic, and long ones still fit
- [ ] Loading, empty and error look designed too
- [ ] Nothing is there only to fill space
