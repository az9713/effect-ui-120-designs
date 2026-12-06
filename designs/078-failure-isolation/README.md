Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 078 Failure isolation

Three cards, three components, on one page.

- **Uptime.** A Subscription ticks every second. It keeps counting while another card fails.
- **Inventory sync.** `SyncInventory` is a `Command.Service` with an `error` Schema (`SyncError`). The fake server fails the first 0, 2 or 5 calls. The body retries with `Effect.retry({ schedule: Schedule.spaced("400 millis"), times: 3 })`, so it makes 4 attempts at most. Each attempt publishes its result to an `Attempts` service, and a Subscription lists them. `Command.match` turns the typed failure into the `SyncFailed` message: "Gave up after 4 attempts. The server answered 503."
- **Counter with a bug.** "Throw in update" throws inside `update`. "Throw in view" makes `view` throw. Either one fails only this child: the page shows its `fallback`, and `onFailure` adds the error to "Failures the page heard about". "Restart the card" changes the child's key, so a fresh instance mounts.

Checked in Chrome: 2 fails then a success at attempt 3 (about 260, 930, 1,580 ms); 5 fails give up after attempt 4 (about 2,260 ms); both throws show the fallback while Uptime counts 5 ticks in 5 seconds; axe WCAG 2 A/AA, 0 violations.

```bash
npm run build
```

Open `designs/078-failure-isolation/dist/index.html`.

Rough agent time: 20 minutes. Line count: 274, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
