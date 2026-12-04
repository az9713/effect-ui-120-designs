/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Duration, Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const Line = Schema.Struct({
  sku: Schema.String,
  name: Schema.String,
  qty: Schema.Number,
  price: Schema.Number
})
export type Line = typeof Line.Type

export const Message = UiSchema.TaggedEnum({
  Added: { sku: Schema.String },
  Removed: { sku: Schema.String },
  ClickedPlace: {},
  Placed: { qty: Schema.Number }
})

const catalog: Record<string, { name: string; price: number }> = {
  mug: { name: "Sample mug", price: 12 },
  notebook: { name: "Sample notebook", price: 8 }
}

export const totalOf = (lines: ReadonlyArray<Line>) =>
  lines.reduce((sum, line) => sum + line.qty * line.price, 0)

export const qtyOf = (lines: ReadonlyArray<Line>) =>
  lines.reduce((sum, line) => sum + line.qty, 0)

const withSku = (lines: ReadonlyArray<Line>, sku: string, next: (line: Line) => Line | undefined) =>
  lines.flatMap((line) => line.sku === sku ? [next(line)].filter((item): item is Line => item !== undefined) : [line])

export class PlaceOrder extends Command.Service<PlaceOrder>()("cart/PlaceOrder", {
  args: { qty: Schema.Number },
  success: Message,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(({ qty }) =>
    Effect.sleep(Duration.millis(20)).pipe(Effect.as(Message.Placed({ qty })))
  )
}

export const Cart = Html.component({
  name: "Cart",
  model: Schema.Struct({
    lines: Schema.Array(Line),
    notice: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ lines: [], notice: "" }),
  update: {
    Added: ($, { sku }) => {
      const item = catalog[sku]
      if (!item) return $.model
      const lines = $.model.lines.some((line) => line.sku === sku)
        ? withSku($.model.lines, sku, (line) => ({ ...line, qty: line.qty + 1 }))
        : [...$.model.lines, { sku, name: item.name, qty: 1, price: item.price }]
      return $.evolve({ lines, notice: "" })
    },
    Removed: ($, { sku }) =>
      $.evolve({
        lines: withSku($.model.lines, sku, (line) => line.qty > 1 ? { ...line, qty: line.qty - 1 } : undefined),
        notice: ""
      }),
    ClickedPlace: ($) =>
      qtyOf($.model.lines) === 0
        ? $.evolve({ notice: "Cart is empty." })
        : $.evolve({ notice: "Placing order." }).run(PlaceOrder.make({ qty: qtyOf($.model.lines) })),
    Placed: ($, { qty }) => $.evolve({ lines: [], notice: `Placed ${qty}.` })
  },
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Story"),
      h.h1.children("Cart"),
      h.p.class("muted").children("Story tests send these messages and resolve Place order by hand."),
      h.ul.children(
        model.lines.map((line) =>
          h.li.key(line.sku).children(`${line.qty} × ${line.name}`)
        )
      ),
      h.p.attr("role", "status").children(model.notice === "" ? `Total ${totalOf(model.lines)}` : model.notice),
      h.div.class("row").children(
        h.button.class("primary").on("click", Message.Added({ sku: "mug" })).children("Add mug"),
        h.button.on("click", Message.Added({ sku: "notebook" })).children("Add notebook"),
        h.button.on("click", Message.Removed({ sku: "mug" })).children("Remove mug"),
        h.button.on("click", Message.ClickedPlace()).children("Place order")
      )
    )
}).pipe(Component.provide(PlaceOrder.layer))
