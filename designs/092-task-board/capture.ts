/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { writeFileSync } from "node:fs"
import { Effect } from "effect"
import { OpenTuiTest } from "@effect/ui-opentui/testing"
import { playerPage, type Shot } from "../frame-player.ts"
import { TaskBoard } from "./board.ts"

const program = Effect.gen(function*() {
  const app = yield* OpenTuiTest.mount(TaskBoard, {}, { width: 80, height: 24 })
  yield* app.settle
  const frames: Array<Shot> = []
  const shot = (label: string, cols: number, rows: number, about: string) => {
    frames.push({ label, cols, rows, text: app.captureFrame(), about })
  }
  shot("seeded", 80, 24, "Twelve sample tasks, with the cursor in the new-task field.")
  yield* app.typeText("Sample task")
  yield* app.pressEnter
  yield* app.settle
  shot("added", 80, 24, "A task named Sample task was added to the list.")
  yield* app.pressKey("\t")
  yield* app.pressKey("j")
  yield* app.settle
  shot("scrolled", 80, 24, "Tab moved into the list, then j scrolled it down one line.")
  yield* app.resize(120, 40)
  yield* app.settle
  shot("wide", 120, 40, "The same board at 120 by 40. The list grows to fill the extra rows.")
  return frames
}).pipe(Effect.scoped)

const frames = await Effect.runPromise(program)
writeFileSync(new URL("./frames.json", import.meta.url), JSON.stringify(frames))
writeFileSync(
  new URL("./player.html", import.meta.url),
  playerPage("Task board", "Each button shows one captured frame. The frame itself can be focused.", frames)
)
console.log(`captured ${frames.length} frames`)
