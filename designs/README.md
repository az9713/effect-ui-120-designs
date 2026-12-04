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

Terminal designs run on Bun 1.3.14 or newer:

```bash
bun designs/092-task-board/main.ts
bun designs/092-task-board/capture.ts
bun designs/118-cart-hosts/tui-main.ts
bun designs/118-cart-hosts/capture.ts
```

`capture.ts` writes `player.html`, which replays frames from `OpenTuiTest.captureFrame` at 80×24 and 120×40.
