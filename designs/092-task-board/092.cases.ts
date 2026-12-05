/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { TaskBoard } from "./board.ts"

const items = Array.from({ length: 12 }, (_, index) => `Sample task ${index + 1}`)

export const TaskCases = Case.make(TaskBoard, {
  empty: { model: { draft: "", items: [], selected: 0, focus: "input", cols: 80, rows: 24 } },
  seeded: {},
  added: { model: { draft: "", items: [...items, "Sample task"], selected: 12, focus: "input", cols: 80, rows: 24 } },
  "select-focused": { model: { draft: "", items, selected: 3, focus: "list", cols: 80, rows: 24 } },
  "list-focused": { model: { draft: "", items, selected: 3, focus: "list", cols: 80, rows: 24 } }
})
