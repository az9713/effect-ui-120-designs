Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 121 Feature swap

A new design, not in `plan.md`. The audit (section 9, item 4) asked for it: one parent renders a feature, and a toggle rebuilds it with the real Layer or a fake Layer. The same view runs against both.

- `WeatherFeature` is a `Feature.Service`: a contract with a props Schema. `WeatherCard` is the one implementation. It shows a `GetForecast` query, which needs a `WeatherApi` service.
- `WeatherApi` has two Layers. `slowLayer` stands in for an HTTP client: it takes 600 ms to build, and each call takes 700 ms. `fakeLayer` is what a test uses: it builds at once and returns fixed values. Nothing leaves the page.
- `SwapShell` uses a keyed `Component.provide`: `key` reads `model.backend`, and `layer` builds `WeatherFeature.toLayer(WeatherCard)` over the selected `WeatherApi` Layer. A key change builds the new Layer and remounts the card.
- The card shows "Served by: …, build #N". Each swap shows a new build number. While the slow Layer builds, the parent's `fallback` shows "Building the Layer…".
- The °F switch is the card's own Model, so a swap resets it. That is the documented cost of a keyed provide: everything below remounts.

Found while building: a fresh `Query.layer()` merged next to the feature Layer did not reach the card. The feature closes its requirements where its Layer is built, so the card used the mount's cache, and the fake's data showed under the slow Layer. The fix puts `Query.layer()` inside the feature's Layer (`layerFor` in `Swap.ts`).

Checked in Chrome: slow build #1, fake build #2, slow build #3, the °F reset, "Building the Layer…" during the slow build; axe WCAG 2 A/AA, 0 violations.

```bash
npm run build
```

Open `designs/121-feature-swap/dist/index.html`.

Rough agent time: 20 minutes. Line count: 222, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
