Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# Pilot

Ten Effect UI designs. Effect is pinned to 4.2.0.

```bash
npm ci
npm run typecheck
npm test
npm run report
npm run build
```

Open `designs/index.html` for the gallery. Browser designs build to one HTML file in `dist/`.

Each design folder has its own README. Terminal designs run on Bun 1.3.14 or newer. `npm run terminals` launches both terminal entries and exits:

```bash
bun designs/092-task-board/main.ts
bun designs/092-task-board/capture.ts
bun designs/118-cart-hosts/tui-main.ts
bun designs/118-cart-hosts/capture.ts
```

`capture.ts` writes `player.html`, which replays frames from `OpenTuiTest.captureFrame` at 80×24 and 120×40.
