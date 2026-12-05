Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 083 Checkout timeline

Checkout beside the DevTools timeline. Every message shows a Model diff.

The quantity buttons send intent (`ClickedMore`, `ClickedFewer`), not a value computed when the page was drawn, so `update` reads the current qty. Before this change, three quick clicks on More from 1 gave 2; now they give 4.

Place order runs a fake `PlaceOrder` Command (600 ms, `switch` mode). The inspector shows the chain: the click, `ClickedPlaceOrder`, the Command's start, its result `PlacedOrder`, and its end. A second click while the order is in flight is ignored.

## Upstream gaps

`DevTools.layer` (4.2.0) takes only `position`, `size`, `exclude`, `server`, `webMcp` and `fields`. So `main.ts` keeps a small override for three things the library has no option for:

1. **Dock the inspector in the page.** The overlay is a popover that floats over the page. No option places it in normal flow.
2. **Force a dark theme.** The overlay follows `prefers-color-scheme`. No option sets the theme.
3. **Accessible names.** Without the override, axe (WCAG 2 A and AA) finds in the inspector document: no `lang`, no `<title>`, and `label-content-name-mismatch` on the launcher and on each timeline row.

During time travel the live app runs hidden (library behaviour); Resume restores it.

From 1024px the checkout fills the left column and the inspector sits beside it. Below 1024px the inspector is a bottom sheet, about 45% of the viewport height, in normal flow under the checkout, so it does not cover Fewer, More, Apply, or Place order. The sheet stays in the page at every width from 390 to 1440. Its theme is forced dark, including on a light-mode system. Headings stay above their content. Focusing a control scrolls it clear of the sheet.

```bash
npm run build
```

Open `designs/083-checkout-timeline/dist/index.html`.

Rough agent time: 15 minutes. Line count: 291, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
