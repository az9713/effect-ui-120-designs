Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 068 Search with URL state

The search text, the order and the page live in the URL. No Model holds a copy: the root holds only the route, and `Router.subscription` delivers each change. The query reads its args from the route.

- Typing calls `Router.patchSearch` with `history: "replace"` and resets the page. The query waits for typing to stop (`debounce: "200 millis"`).
- The order buttons and Previous / Next push a history entry, so Back undoes them.
- Defaults stay out of the URL: `sort=title` and `page=1` print as nothing. A bad value, such as `page=-3` or `sort=price`, decodes to the default (`Schema.withDecodingDefaultKey`).
- The page is a static file, so it uses `BrowserRouter.layerHash`: the route is after `#`.

Checked in Chrome on 2026-12-05: open `#/?q=ri&sort=year&page=2`, type "ver" one key at a time, click Next, click A–Z, press Back, reload. Each step shows the matching URL, input text, order and page. axe (WCAG 2 A/AA) found 0 violations.

```bash
npm run build
```

Open `designs/068-url-search/dist/index.html#/?q=river&sort=year&page=2`.

Rough agent time: 30 minutes. Line count: 185, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
