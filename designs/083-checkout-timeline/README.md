Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 083 Checkout timeline

Checkout beside the DevTools timeline. Every message shows a Model diff.

During time travel the live app runs hidden (library behaviour); Resume restores it.

`DevTools.layer` only offers a corner, so at 1280px plain CSS keeps the checkout in a left column and caps the inspector iframe to the right. At 390px the open inspector floats along the bottom and does not cover the checkout buttons.

```bash
npm run build
```

Open `designs/083-checkout-timeline/dist/index.html`.

Rough agent time: 15 minutes. TypeScript and CSS in this folder: 121 lines, not counting the library or the built file.
