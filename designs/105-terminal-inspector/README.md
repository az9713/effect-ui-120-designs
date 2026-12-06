Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 105 Terminal game under the inspector

The 119 terminal snake, with its message log streamed to the browser inspector. The audit (section 9, item 9) keeps this one: it shows the same inspector on a host with no DOM.

- `tui-main.ts` runs `SnakeTui` from #119 with `OpenTuiHost.run`, and provides `layer()` from `@effect/ui-devtools/DevToolsHeadless`. That Layer is a `MessageLog` that sends each entry over a WebSocket to the DevTools server, with host `"terminal"`. No component code changes.
- `record.ts` plays a short scripted game on a headless terminal (`OpenTuiTest`, 60×20) with the same Layer: p (start), 720 ms, s (down), 540 ms, a (left), 360 ms, p (pause).

Checked on 2026-12-06 with the server running:

- `list_sessions` over MCP: one session, app `SnakeTui`, host `terminal`, 17 entries.
- `count_entries`: 12 Updates (8 `Ticked`, 2 `Turned`, 2 `ToggledPause`), 2 SubscriptionStarted, 1 SubscriptionStopped (the timer, at pause).
- The server's browser page (`http://127.0.0.1:4774/`) listed the timeline #2 to #16. Entry #13 `Turned` showed its source, the `@effect/ui-opentui/terminal ["keypress"]` Subscription, and the Model diff `next: "down" → "left"`.

Not saved: a screenshot. The Chrome screenshot call timed out twice in this session; the evidence above is the page text.

To run it yourself:

```bash
npx effect-ui-devtools --port 4774
# open http://127.0.0.1:4774/ in a browser, then:
bun designs/105-terminal-inspector/tui-main.ts      # play with w a s d, p, r
bun designs/105-terminal-inspector/record.ts        # or the scripted game
```

`npm run terminals` launches `tui-main.ts` with `EFFECT_UI_SMOKE=1` (import check only).

Rough agent time: 10 minutes. Line count: 52, from `wc -l` of `tui-main.ts` and `record.ts`.
