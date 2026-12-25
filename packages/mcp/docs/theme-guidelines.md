# Theme guidelines

How to theme Velkin UI so it stays accessible and consistent with the shipped default.

## What you can change

`VuThemeConfig` takes a few bounded inputs. Everything else is derived, so contrast, layering and
sizing hold for any combination:

| Input      | Values                                | Drives                                                      |
| ---------- | ------------------------------------- | ----------------------------------------------------------- |
| `primary`  | any CSS colour                        | accent fill, focus ring, accent text, tint hue of the greys |
| `neutral`  | any CSS colour                        | tint hue of the greys (defaults to `primary`'s hue)         |
| `tint`     | `none` · `subtle`                     | how much the greys lean toward that hue                     |
| `radius`   | `sharp` · `default` · `round`         | every corner (capsules stay capsules)                       |
| `density`  | `compact` · `default` · `comfortable` | every space, control height and row height                  |
| `fontSans` | font stack                            | body and UI type                                            |
| `fontMono` | font stack                            | code                                                        |

Fixed on purpose: page, surface and text lightness (light and dark), the status colours (success,
warning, danger), the type scale, motion and elevation. There is no raw `--vu-*` override.

## Choosing `primary`

- Its hue and chroma are kept; its lightness is fitted to the band where white labels on accent
  fills pass contrast, and accent text is generated at a readable lightness for each mode. A pale or
  very dark brand colour therefore still works, but reads slightly deeper or lighter than the swatch.
- Keep its hue **≥ 40°** from the status hues (danger ≈ 27°, warning ≈ 67°, success ≈ 147°), or
  accents read as a status. The provider warns in development when it is closer.
- OKLCH hue landmarks: 20–30 red, 70–90 amber, 140–160 green, 190–210 teal, 230–260 blue,
  280–300 violet, 340–360 pink.

## Checklist

- [ ] Only `VuThemeConfig` inputs are used (no per-component colour overrides in app CSS)
- [ ] `primary` hue ≥ 40° from danger, warning and success
- [ ] Viewed in light and dark mode
- [ ] In this repo: `npm run check:theme` is green for every showcase preset
