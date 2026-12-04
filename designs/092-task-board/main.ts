/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { runMain } from "@effect/platform-node/NodeRuntime"
import { OpenTuiHost } from "@effect/ui-opentui"
import { TaskBoard } from "./board.ts"

if (process.env.EFFECT_UI_SMOKE === "1") {
  console.log("092 task board entry ok")
} else {
  OpenTuiHost.run(TaskBoard, {}).pipe(runMain)
}
