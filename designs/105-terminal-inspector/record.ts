/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * Plays a short scripted game on a headless terminal (OpenTuiTest, 60×20)
 * with the same headless log Layer as tui-main.ts, so the browser inspector
 * at the DevTools server shows a terminal session.
 */
import { layer as headlessLog } from "@effect/ui-devtools/DevToolsHeadless"
import { OpenTuiTest } from "@effect/ui-opentui/testing"
import { Effect } from "effect"
import { SnakeTui } from "../119-snake-hosts/tui.ts"

const program = Effect.gen(function*() {
  const app = yield* OpenTuiTest.mount(SnakeTui, {}, { width: 60, height: 20 })
  yield* app.settle
  yield* app.pressKey("p")
  yield* Effect.sleep("720 millis")
  yield* app.pressKey("s")
  yield* Effect.sleep("540 millis")
  yield* app.pressKey("a")
  yield* Effect.sleep("360 millis")
  yield* app.pressKey("p")
  yield* app.settle
  const frame = app.captureFrame()
  // Give the socket time to deliver the last entries.
  yield* Effect.sleep("800 millis")
  return frame
}).pipe(Effect.scoped, Effect.provide(headlessLog()))

console.log(await Effect.runPromise(program))
