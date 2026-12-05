/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { Checkout } from "./main.ts"

export const CheckoutCases = Case.make(Checkout, {
  start: {},
  quantity: { model: { qty: 3, code: "", discount: false, placed: false, codeError: "" } },
  discounted: { model: { qty: 2, code: "SAMPLE", discount: true, placed: false, codeError: "" } },
  placed: { model: { qty: 2, code: "SAMPLE", discount: true, placed: true, codeError: "" } }
})
