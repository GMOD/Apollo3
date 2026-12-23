# Apollo branding

Standard Apollo logo files. Copy files from here when you need a logo somewhere
else.

## Which file to use

Pick a layout:

| Layout     | Use it for                                  | PNG widths (px)      |
| ---------- | ------------------------------------------- | -------------------- |
| Icon       | Places where the name "Apollo" is nearby    | 256, 512, 1024, 2048 |
| Horizontal | Page headers, READMEs and other wide spaces | 700, 1400, 2800      |
| Stacked    | Slides, posters and other square spaces     | 512, 1024, 2048      |
| Small icon | Icons 48 px and below, such as favicons     | 16, 32, 48           |

Then pick a color:

| Layout     | Teal                                                     | Light                                                                | Black                                                                |
| ---------- | -------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Icon       | [apollo-logo](svg/apollo-logo.svg)                       | [apollo-logo-light](svg/apollo-logo-light.svg)                       | [apollo-logo-black](svg/apollo-logo-black.svg)                       |
| Horizontal | [apollo-logo-horizontal](svg/apollo-logo-horizontal.svg) | [apollo-logo-horizontal-light](svg/apollo-logo-horizontal-light.svg) | [apollo-logo-horizontal-black](svg/apollo-logo-horizontal-black.svg) |
| Stacked    | [apollo-logo-stacked](svg/apollo-logo-stacked.svg)       | [apollo-logo-stacked-light](svg/apollo-logo-stacked-light.svg)       | [apollo-logo-stacked-black](svg/apollo-logo-stacked-black.svg)       |
| Small icon | [apollo-logo-small](svg/apollo-logo-small.svg)           |                                                                      |                                                                      |

- **Teal** is the default. It works on white and dark backgrounds.
- **Light** is gray and white, for dark or colored backgrounds where teal
  doesn't fit. Don't use it on white, where it is hard to see.
- **Black** is for single-color printing. The stripes and folds are cut out, so
  the background shows through.

Use the SVG where you can, and a PNG from [png/](png/) where SVG isn't
supported. All files have a transparent background.

The small icon leaves out the stripes, which blur together at small sizes, and
has tighter margins.

## Logo colors

| Part      | Teal      | Light     |
| --------- | --------- | --------- |
| Left leg  | `#1AA39B` | `#B3B3B3` |
| Right leg | `#ACD3D1` | `#E6E6E6` |
| Ribbon    | `#85C1BD` | `#D4D4D4` |
| Peak      | `#58B1AC` | `#C4C4C4` |
| Stripes   | `#D3E7E6` | `#FFFFFF` |
| Lettering | `#1AA39B` | `#E6E6E6` |

## Interface colors

These share the logo's teal hue, except for the two accents.

| Color     | Use it for                                                   |
| --------- | ------------------------------------------------------------ |
| `#0C4F4B` | App primary color, website homepage banner                   |
| `#1D817B` | App secondary color, website links and accents in light mode |
| `#25A7A0` | Website links and accents in dark mode                       |
| `#4F0C10` | Red accent (app tertiary color)                              |
| `#571AA3` | Purple accent (app quaternary color)                         |

Don't use the logo teal, `#1AA39B`, for small text on white or as a background
for small white text. Its contrast with white is only 3.1:1, below the 4.5:1
that WCAG AA asks for. Use `#1D817B` instead. `#25A7A0` is only for dark
backgrounds, and also doesn't work behind white text.

The app theme is defined in [theme.ts](../packages/apollo-shared/src/theme.ts),
and the website colors in [custom.css](../packages/website/src/css/custom.css).

## Updating the files

The SVGs are the source files. Don't edit the PNGs by hand. After changing an
SVG, regenerate them from the root of the repo:

```sh
yarn export-branding
```

This also updates the website's icons in
[packages/website/static](../packages/website/static): `favicon.ico`, `icon.svg`
and `apple-touch-icon.png`.

To add a logo or a PNG size, update `exportSizes` in
[scripts/exportBranding.ts](../scripts/exportBranding.ts).
