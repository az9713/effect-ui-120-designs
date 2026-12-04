/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DateTime } from "effect"
import { Case } from "effect/ui/testing"
import { HotelCalendar } from "./main.ts"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)

export const HotelCases = Case.make(HotelCalendar, {
  empty: {},
  bounded: { model: { stay: null, month: day("2026-06-01"), notice: "" } },
  "check-in": {
    model: {
      stay: null,
      month: day("2026-06-01"),
      notice: "Check-out must be after check-in."
    }
  },
  range: {
    model: {
      stay: { start: day("2026-06-19"), end: day("2026-06-22") },
      month: day("2026-06-01"),
      notice: ""
    }
  },
  summary: {
    model: {
      stay: { start: day("2026-07-08"), end: day("2026-07-11") },
      month: day("2026-07-01"),
      notice: ""
    }
  }
})
