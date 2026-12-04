/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { LogViewer } from "./main.ts"

export const LogCases = Case.make(LogViewer, {
  start: {},
  typed: { model: { text: "50000", index: 0, token: 0 } },
  jumped: { model: { text: "50000", index: 50000, token: 1 } },
  end: { model: { text: "99999", index: 99999, token: 2 } }
})
