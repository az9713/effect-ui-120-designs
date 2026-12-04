/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { OpenTui, OpenTuiSubscription } from "@effect/ui-opentui"
import { initCart, Line, Message, reduce, totalOf } from "./logic.ts"

export const CartTui = OpenTui.component({
  name: "CartTui",
  model: Schema.Struct({ lines: Schema.Array(Line) }),
  message: Message
}).make({
  init: initCart,
  update: ($, message) => reduce($.model, message),
  subscriptions: () => [
    OpenTuiSubscription.shortcuts([
      { key: "a", message: Message.Added({ sku: "mug" }) },
      { key: "n", message: Message.Added({ sku: "notebook" }) },
      { key: "x", message: Message.Removed({ sku: "mug" }) }
    ])
  ],
  view: (h, model) =>
    h.box.style({ border: true, flexDirection: "column", padding: 1, width: "100%", height: "100%" }).title("Cart").children(
      h.scrollbox.style({ height: 10 }).children(
        model.lines.length === 0
          ? h.text("Empty")
          : model.lines.map((line) => h.text(`${line.qty} x ${line.name}`))
      ),
      h.text(`Total ${totalOf(model)}`),
      h.text(h.b("a"), " mug  ", h.b("n"), " notebook  ", h.b("x"), " remove mug")
    )
})
