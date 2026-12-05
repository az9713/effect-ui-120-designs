/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { Cart } from "./Cart.ts"

export const CartCases = Case.make(Cart, {
  empty: {},
  added: {
    model: {
      lines: [{ sku: "mug", name: "Sample mug", qty: 2, price: 12 }],
      notice: "",
      receipt: ""
    }
  },
  placing: {
    model: {
      lines: [{ sku: "notebook", name: "Sample notebook", qty: 1, price: 8 }],
      notice: "Placing order.",
      receipt: ""
    }
  },
  placed: {
    model: {
      lines: [],
      notice: "",
      receipt: "Order placed: 1 × Sample notebook, total $8.00"
    }
  }
})
