/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * The 119 terminal snake, with its message log streamed to a DevTools server.
 * Run `npx effect-ui-devtools` first, open the URL it prints, then:
 *   bun designs/105-terminal-inspector/tui-main.ts
 */
import { runMain } from "@effect/platform-node/NodeRuntime"
import { layer as headlessLog } from "@effect/ui-devtools/DevToolsHeadless"
import { OpenTuiHost } from "@effect/ui-opentui"
import { Effect } from "effect"
import { SnakeTui } from "../119-snake-hosts/tui.ts"

if (process.env.EFFECT_UI_SMOKE === "1") {
  console.log("105 terminal inspector entry ok")
} else {
  OpenTuiHost.run(SnakeTui, {}).pipe(Effect.provide(headlessLog()), runMain)
}
