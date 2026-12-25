# Theme provider

`<vu-theme-provider>` / `VuThemeProvider` supplies:

- Light, dark, or system preference (`preference`, `persist`)
- CSS variable injection (`scope`: root | host | both)
- Locale for built-in strings (`locale`)

Use `VuThemeSwitcher` for a built-in preference control.

## Custom theme

Pass a `theme` config (`VuThemeConfig`). It takes a few bounded inputs, and every other token
derives from them, so any combination keeps the library's look, sizing and WCAG AA contrast:

```ts
theme = {
  primary: "#4f46e5", // any CSS colour; lightness is fitted so labels on it stay readable
  neutral: "#f5efe6", // optional: colour whose hue tints the greys (defaults to primary's hue)
  tint: "subtle", // "none" | "subtle"
  radius: "default", // "sharp" | "default" | "round"
  density: "default", // "compact" | "default" | "comfortable"
  fontSans: "Inter, system-ui, sans-serif",
};
```

- The accent, focus ring, accent text and the tint of every neutral come from `primary` (and
  `neutral`). Page, surface and text lightness never change, in light or dark mode.
- Status colours (success, warning, danger) are fixed. Keep `primary` at least 40° in hue away from
  them, or accents read as a status (the provider warns in development).
- There is no raw `--vu-*` override: one-off token edits are what make screens drift apart.
- `radius` scales every corner from one base (capsules stay capsules); `density` scales every space,
  control height and row height from one unit.

Authoring guidance (OKLCH, WCAG AA, hue separation): see [theme-guidelines.md](./theme-guidelines.md).
