Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 087 Cart story

Vitest and @effect/vitest on happy-dom. The Story sends Messages and resolves the place-order Command by hand. `npm run report` writes a standalone HTML report.

```bash
npm test
npm run report
npm run build
```

The report is `designs/087-cart-story/report.html`. The page is `designs/087-cart-story/dist/index.html`.

Rough agent time: 12 minutes. Line count: 120, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
