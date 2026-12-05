Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 083 Checkout timeline

Checkout beside the DevTools timeline. Every message shows a Model diff.

During time travel the live app runs hidden (library behaviour); Resume restores it.

From 1024px the checkout fills the left column and the inspector sits beside it. Below 1024px the inspector is a bottom sheet, about 45% of the viewport height, in normal flow under the checkout, so it does not cover Fewer, More, Apply, or Place order. The sheet stays in the page at every width from 390 to 1440. Its theme is forced dark, including on a light-mode system. Headings stay above their content. Focusing a control scrolls it clear of the sheet.

```bash
npm run build
```

Open `designs/083-checkout-timeline/dist/index.html`.

Rough agent time: 15 minutes. Line count: 235, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
