Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 081 Shipped query results

The build prerenders the page with `HtmlServerVite`. `HtmlServer.renderToHtml` runs the `ListReleases` query once and ships the settled entry in the page state, under `~query`. `HtmlHydrate.hydrate` adopts that entry. The browser does not fetch it again.

The page proves this on screen:

- "refetches in this browser" counts each fetch the browser runs. It stays at 0 after load.
- "fetched on" says `server` and shows the build time.
- "Refetch on purpose" invalidates the entry with a Command. The counter goes to 1 and "fetched on" says `browser`. This shows that the counter is live.

## Why `staleTime: "Infinity"`

A prerender sets `~static: true`, because the age of the HTML is unknown. The client hydrates each static entry stale and refetches it once, unless the query's `staleTime` is `"Infinity"` (`Query.ts`: `entry.invalidated = hydratedStatic && def.staleMs !== Infinity`).

Ablation, run on 2026-12-05 in Chrome: with `staleTime: "1 hour"`, the same build shows "1" refetch and "fetched on: browser" after load. With `"Infinity"` it shows "0" and "server".

For per-request HTML (not a prerender), pass `static: false` to `renderToHtml`. Then entries hydrate fresh, and a finite `staleTime` also skips the refetch.

```bash
npm run build
```

Open `designs/081-shipped-results/dist/index.html` from a local server. The notes show with JavaScript off; the refetch button needs JavaScript.

Rough agent time: 35 minutes. Line count: 202, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.test.ts`.
