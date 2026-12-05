/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { writeFileSync } from "node:fs"
import { Effect } from "effect"
import { OpenTuiTest } from "@effect/ui-opentui/testing"
import { playerPage, type Shot } from "../frame-player.ts"
import { CartTui } from "./tui.ts"

const program = Effect.gen(function*() {
  const app = yield* OpenTuiTest.mount(CartTui, {}, { width: 80, height: 24 })
  yield* app.settle
  const frames: Array<Shot> = []
  const shot = (label: string, cols: number, rows: number, about: string) => {
    frames.push({ label, cols, rows, text: app.captureFrame(), about })
  }
  shot("empty", 80, 24, "The cart has no items yet.")
  yield* app.pressKey("a")
  yield* app.pressKey("n")
  yield* app.pressKey("x")
  yield* app.settle
  shot("same-actions", 80, 24, "Add mug, add notebook, then remove the mug. One notebook remains.")
  yield* app.resize(120, 40)
  yield* app.settle
  shot("wide", 120, 40, "The same cart at 120 by 40. The list grows to fill the extra rows.")
  return frames
}).pipe(Effect.scoped)

const frames = await Effect.runPromise(program)
writeFileSync(new URL("./frames.json", import.meta.url), JSON.stringify(frames))
writeFileSync(
  new URL("./player.html", import.meta.url),
  playerPage("Cart frames", "Keys a, n, and x match Add mug, Add notebook, and Remove mug on the web view.", frames)
)
console.log(`captured ${frames.length} frames`)
