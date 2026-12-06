Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 123 One trace across two clicks

A release takes two clicks: Preflight, then Ship. Between them the user can wait as long as they like. Both Commands land in one trace, and the page draws that trace as a span waterfall.

- **Span context in the Model.** `Command.map` gives Preflight's run `SpanContext` as its second argument. The panel keeps it in the Model as plain data. Ship runs with `Command.withParentSpan(model.preflight)`, so its span is a child of Preflight's span. No span or fiber stays open between the clicks.
- **Waterfall.** `TracingLive` wraps `Tracer.nativeTracer` and reports each ended span. A Subscription turns the reports into messages. The waterfall shows the newest trace: Preflight with its two parallel checks, a gap while you decide, then Ship with build, upload and switch traffic, one level deeper.
- **Shared UiAtom.** The release status is an Atom shared with `UiAtom.share`. The panel writes it with `Status.set`. A second root, `StatusBadge`, mounted on its own element, reads it through `reads`. Both roots get one `AtomRegistry.layer`.

Checks, 2026-12-05:

- Story test: Ship's span has Preflight's trace id. Ablation: with `Command.withParentSpan` removed, the test fails (`expected '…05' to equal '…02'`). `expectExact` alone does not compare `parentSpan`, so the test asserts the trace id.
- Chrome: Preflight, wait 1.5 s, Ship. The page shows 7 spans in one trace; Ship and its steps start at about 78% of the axis, after the wait. The header badge reads "Live: v1.7". axe (WCAG 2 A/AA): 0 violations.

```bash
npm run build
```

Open `designs/123-release-trace/dist/index.html`.

Rough agent time: 40 minutes. Line count: 234, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
