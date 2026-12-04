/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { CountryPicker } from "./main.ts"

export const CountryCases = Case.make(CountryPicker, {
  empty: {},
  browsing: { model: { open: true, code: "", text: "" } },
  filtered: { model: { open: true, code: "", text: "Amber" } },
  selected: { model: { open: false, code: "S001", text: "Sample North Amberarch (S001)" } },
  "no-match": { model: { open: true, code: "", text: "zzzz" } }
})
