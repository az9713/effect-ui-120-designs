Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 083 Checkout timeline

Checkout beside the DevTools timeline. Every message shows a Model diff.

During time travel the live app runs hidden (library behaviour); Resume restores it.

`DevTools.layer` only offers a corner and draws its own panel, about 920×560. This page does not resize that panel. It floats. At 1280px the checkout sits in a left column so Fewer, More, Apply, and Place order stay clear of it. At 390px the same panel floats over the lower page: it can cover the Order card text, and those four buttons stay above it. On that narrow panel the header wraps onto a second line so Follow latest and Close stay inside it once Resume appears.

```bash
npm run build
```

Open `designs/083-checkout-timeline/dist/index.html`.

Rough agent time: 15 minutes. TypeScript and CSS in this folder: 146 lines, not counting the library or the built file.
