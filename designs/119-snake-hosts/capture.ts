/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { writeFileSync } from "node:fs"
import { Effect } from "effect"
import { TestClock } from "effect/testing"
import { OpenTuiTest } from "@effect/ui-opentui/testing"
import { playerPage, type Shot } from "../frame-player.ts"
import { SnakeTui } from "./tui.ts"

// The TestClock drives the shared timer, so the frames are the same on every run.
const program = Effect.gen(function*() {
  const app = yield* OpenTuiTest.mount(SnakeTui, {}, { width: 60, height: 20 })
  yield* app.settle
  const frames: Array<Shot> = []
  const shot = (label: string, about: string) => frames.push({ label, cols: 60, rows: 20, text: app.captureFrame(), about })
  shot("start", "Tick 0. The same start as the web page.")
  yield* app.pressKey("p")
  yield* TestClock.adjust("540 millis")
  yield* app.settle
  shot("three-ticks", "540 ms on the TestClock: 3 ticks of 180 ms, 3 cells to the right. p started the game.")
  yield* app.pressKey("s")
  yield* TestClock.adjust("360 millis")
  yield* app.settle
  shot("turned-down", "s turns down. 2 more ticks.")
  yield* app.pressKey("p")
  yield* TestClock.adjust("5 seconds")
  yield* app.settle
  shot("paused", "p pauses: the timer Subscription is dropped, so 5 more seconds add no tick.")
  return frames
}).pipe(Effect.scoped, Effect.provide(TestClock.layer()))

const frames = await Effect.runPromise(program)
writeFileSync(new URL("./frames.json", import.meta.url), JSON.stringify(frames))
writeFileSync(
  new URL("./player.html", import.meta.url),
  playerPage("Snake frames", "The terminal view of the same snake logic, driven by the TestClock.", frames)
)
console.log(`captured ${frames.length} frames`)
