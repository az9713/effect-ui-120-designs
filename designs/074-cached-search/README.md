Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 074 Cached live search

A search over 120 sample book titles, built on `Query`. Nothing leaves the page: each request is a timed sleep.

What is on the screen, and where it comes from:

- **Switch mode.** The search has no debounce. Each keystroke moves the query to new args, and the cache interrupts the fetch that nothing watches any more. Type "river": the log shows 4 calls "cancelled at ~16 ms" and 1 "done".
- **Counters.** "Network calls" and "cancelled" come from the fetcher itself: it publishes its start and its end (including its `Effect.onInterrupt` finalizer) to a `Network` service, and a Subscription turns those events into Messages. "Served from cache" is searches typed minus search calls whose trigger is `watch`.
- **Why each call ran.** The cache runs the fetcher inside a span with a `trigger` attribute. The log shows it: typed, tab came back (`visibility`), back online, hover prefetch.
- **Refetch on focus.** Search results are stale after 20 seconds. Switch to another tab for 20 seconds and back: a "tab came back" call runs.
- **Prefetch on hover.** Hover or focus a result: `PrefetchBook` calls `GetBook.prefetch`. A click then shows the detail with no wait.
- **QueryPersistence.** Both queries have `persist: true`, and the mount gets `QueryPersistence.layerKvs` over `localStorage`. Click "Simulate offline" and reload: the saved results show at once, marked "Offline. Showing saved results from …". The refetch fails, and the Failure keeps the saved value as `previousSuccess`. Click the button again: `SetOffline` invalidates both queries, and they refetch.

Not built: the optimistic update from the plan row. It needs a write, and this design has none.

```bash
npm run build
```

Open `designs/074-cached-search/dist/index.html`. Checked in Chrome: switch-mode cancels, cache hit, prefetch, offline reload, axe WCAG 2 A/AA with 0 violations.

Rough agent time: 40 minutes. Line count: 360, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.test.ts`.
