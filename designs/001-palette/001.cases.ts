/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { Palette } from "./main.ts"

export const PaletteCases = Case.make(Palette, {
  closed: {},
  open: { model: { open: true, query: "", last: "", zoom: 100 } },
  filtered: { model: { open: true, query: "zoom", last: "", zoom: 100 } },
  empty: { model: { open: true, query: "zzzz", last: "", zoom: 100 } },
  ran: { model: { open: false, query: "", last: "Toggle grid ran.", zoom: 100 } }
})
