/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { NodeRuntime } from "@effect/platform-node"
import { OpenTuiHost } from "@effect/ui-opentui"
import { TaskBoard } from "./board.ts"

OpenTuiHost.run(TaskBoard, {}).pipe(NodeRuntime.runMain)
