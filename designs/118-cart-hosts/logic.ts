/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * No host import. Web and terminal views both call `reduce`.
 */
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"

export const Line = Schema.Struct({
  sku: Schema.String,
  name: Schema.String,
  qty: Schema.Number,
  price: Schema.Number
})
export type Line = typeof Line.Type
export type CartModel = { readonly lines: ReadonlyArray<Line> }

export const Message = UiSchema.TaggedEnum({
  Added: { sku: Schema.String },
  Removed: { sku: Schema.String }
})
export type Message = typeof Message.Type

const catalog: Record<string, { name: string; price: number }> = {
  mug: { name: "Sample mug", price: 12 },
  notebook: { name: "Sample notebook", price: 8 }
}

export const initCart = (): CartModel => ({ lines: [] })

export const totalOf = (model: CartModel) =>
  model.lines.reduce((sum, line) => sum + line.qty * line.price, 0)

export const reduce = (model: CartModel, message: Message): CartModel => {
  if (message._tag === "Added") {
    const item = catalog[message.sku]
    if (!item) return model
    const found = model.lines.find((line) => line.sku === message.sku)
    const lines = found
      ? model.lines.map((line) => line.sku === message.sku ? { ...line, qty: line.qty + 1 } : line)
      : [...model.lines, { sku: message.sku, name: item.name, qty: 1, price: item.price }]
    return { lines }
  }
  return {
    lines: model.lines.flatMap((line) => {
      if (line.sku !== message.sku) return [line]
      return line.qty > 1 ? [{ ...line, qty: line.qty - 1 }] : []
    })
  }
}

export const CartLogic = Component.define({
  name: "CartLogic",
  model: Schema.Struct({ lines: Schema.Array(Line) }),
  message: Message
}).make({
  init: initCart,
  update: ($, message) => reduce($.model, message),
  view: (h, model) => h.el("p").children(String(totalOf(model)))
})
