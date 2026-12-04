/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { CartLogic } from "./logic.ts"

export const CartHostCases = Case.make(CartLogic, {
  empty: {},
  added: {
    model: { lines: [{ sku: "mug", name: "Sample mug", qty: 1, price: 12 }] }
  },
  both: {
    model: {
      lines: [
        { sku: "mug", name: "Sample mug", qty: 1, price: 12 },
        { sku: "notebook", name: "Sample notebook", qty: 1, price: 8 }
      ]
    }
  },
  "mug-removed": {
    model: { lines: [{ sku: "notebook", name: "Sample notebook", qty: 1, price: 8 }] }
  }
})
