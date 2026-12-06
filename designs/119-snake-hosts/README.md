Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 119 Snake on two hosts

One snake game, two hosts. The audit (section 9, item 8) keeps this one because it adds Subscriptions on a timer to the cross-host pattern of #118.

- `logic.ts` has no host import. It holds the Model Schema, the messages, `reduce`, the board as text rows, and `timer`: a Subscription on `Stream.tick("180 millis")`.
- `web.ts` (`Html.component`) and `tui.ts` (`OpenTui.component`) both call `reduce` and both list `timer` only while the game runs. So Pause drops the Subscription, and no tick arrives.
- Web keys: arrows or WASD turn, Space pauses, R restarts, through `HtmlSubscription.onDocument("keydown")`. The page matches the physical key (`code`, such as `KeyW`), not `key`, so Caps Lock, Shift and AZERTY layouts still work. Buttons do the same for touch. Terminal keys: w a s d, p, r, through `OpenTuiSubscription.shortcuts`.
- A new game starts paused ("Ready. Press start."), so the snake does not hit the wall before the player looks.
- Food comes from a seeded generator in the Model, so both hosts and the tests see the same board.

Tests (`Snake.play.test.ts`): 3 checks of `reduce`, and an `HtmlPlay` on `TestHost` where 540 ms of TestClock time gives "Tick 3", and 2 s more after Pause add no tick. `capture.ts` mounts the terminal view with `OpenTuiTest` under a TestClock and writes 4 frames to `player.html`.

Checked in Chrome: Space started the game, 950 ms gave 5 ticks, ArrowDown moved the head from row 6 to row 8 in 2 ticks, Space paused; axe WCAG 2 A/AA, 0 violations.

```bash
npm run build
bun designs/119-snake-hosts/tui-main.ts
bun designs/119-snake-hosts/capture.ts
```

Rough agent time: 20 minutes. Line count: 271, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
