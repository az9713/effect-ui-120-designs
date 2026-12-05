Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 118 Cross-host cart

One cart module with no host import. A thin web view and a thin OpenTUI view. One Story covers the logic, and both views show the same cart after the same actions.

```bash
npm test
npm run build
bun designs/118-cart-hosts/tui-main.ts
bun designs/118-cart-hosts/capture.ts
```

The web page is `designs/118-cart-hosts/dist/index.html`. The terminal needs Bun 1.3.14 or newer. `npm run terminals` launches the terminal entry headless and exits.

Rough agent time: 15 minutes. Line count: 269, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
