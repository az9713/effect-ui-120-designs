/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { OpenTui, OpenTuiSubscription } from "@effect/ui-opentui"
import { initCart, Line, Message, reduce, totalOf } from "./logic.ts"

const TuiMessage = UiSchema.TaggedEnum({
  Added: { sku: Schema.String },
  Removed: { sku: Schema.String },
  Resized: { rows: Schema.Number }
})

export const CartTui = OpenTui.component({
  name: "CartTui",
  model: Schema.Struct({
    lines: Schema.Array(Line),
    rows: Schema.Number
  }),
  message: TuiMessage
}).make({
  init: () => ({ ...initCart(), rows: 24 }),
  update: ($, message) => {
    if (message._tag === "Resized") return $.evolve({ rows: message.rows })
    const next = reduce(
      { lines: $.model.lines },
      message._tag === "Added" ? Message.Added({ sku: message.sku }) : Message.Removed({ sku: message.sku })
    )
    return $.evolve({ lines: next.lines })
  },
  subscriptions: () => [
    OpenTuiSubscription.shortcuts([
      { key: "a", message: TuiMessage.Added({ sku: "mug" }) },
      { key: "n", message: TuiMessage.Added({ sku: "notebook" }) },
      { key: "x", message: TuiMessage.Removed({ sku: "mug" }) }
    ]),
    OpenTuiSubscription.onResize(({ height }) => TuiMessage.Resized({ rows: height }))
  ],
  view: (h, model) => {
    const room = Math.max(1, model.rows - 7)
    const total = totalOf({ lines: model.lines })
    const lines = model.lines.length === 0
      ? ["Your cart is empty."]
      : model.lines.map((line) => `${line.qty} x ${line.name}`)
    const guide = [
      `Total $${total.toFixed(2)}.`,
      "a adds a mug. n adds a notebook. x removes a mug.",
      "This is the same cart as the web page.",
      "A mug is $12. A notebook is $8.",
      "Removing a mug that is not there does nothing.",
      "The total updates as soon as the keys land.",
      "A wide terminal gives this guide more room.",
      "Place the matching order from the web view.",
      "The web page shows the same lines and the same total.",
      "An empty cart says so in both places.",
      "Adding a mug twice stacks the quantity.",
      "The notebook stays when the mug is removed.",
      "Totals use dollars, the same as the web page.",
      "No order is sent from this terminal.",
      "The keys work from the first row of the cart.",
      "Sample mug and Sample notebook are the only items.",
      "The border grows with the terminal.",
      "At 120 columns each line uses the full width.",
      "At 40 rows this guide fills the spare rows.",
      "Start from an empty cart, then press a or n.",
      "x removes one mug, not the notebook.",
      "Both screens add and remove the same way.",
      "Quantity never goes below one; the line is removed.",
      "The total line under the list matches the guide.",
      "Nothing here is a second cart.",
      "Press a to put a mug on the list.",
      "Press n to put a notebook on the list.",
      "Press x to take one mug off the list.",
      "The first line is the cart, or the empty message.",
      "Dollars are shown on the total, not a bare number.",
      "Two mugs would read 2 x Sample mug.",
      "One notebook reads 1 x Sample notebook.",
      "The web Place order button uses this same total.",
      "Clearing the web cart does not clear this screen.",
      "Each key is handled as soon as it is pressed.",
      "The guide stops when the rows are full.",
      "Sample prices stay 12 and 8."
    ]
    for (const line of guide) {
      if (lines.length >= room) break
      lines.push(line)
    }
    return h.box.style({ border: true, flexDirection: "column", padding: 1, width: "100%", height: "100%" }).title("Cart").children(
      h.scrollbox.style({ height: room }).children(lines.map((line) => h.text(line))),
      h.text(`Total $${total.toFixed(2)}`),
      h.text(h.b("a"), " mug  ", h.b("n"), " notebook  ", h.b("x"), " remove mug")
    )
  }
})
