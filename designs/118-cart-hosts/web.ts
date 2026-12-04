/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { initCart, Line, Message, reduce, totalOf } from "./logic.ts"

export const CartWeb = Html.component({
  name: "CartWeb",
  model: Schema.Struct({ lines: Schema.Array(Line) }),
  message: Message
}).make({
  init: initCart,
  update: ($, message) => reduce($.model, message),
  view: (h, model) =>
    h.main.class("page").attr("data-total", String(totalOf(model))).children(
      h.p.class("kicker").children("Effect UI · web view"),
      h.h1.children("Cart"),
      h.p.class("muted").children("Same reduce as the terminal view and the Story test."),
      h.ul.children(model.lines.map((line) => h.li.key(line.sku).children(`${line.qty} × ${line.name}`))),
      h.p.attr("role", "status").children(`Total ${totalOf(model)}`),
      h.div.class("row").children(
        h.button.class("primary").attr("data-action", "add-mug").on("click", Message.Added({ sku: "mug" })).children("Add mug"),
        h.button.attr("data-action", "add-notebook").on("click", Message.Added({ sku: "notebook" })).children("Add notebook"),
        h.button.attr("data-action", "remove-mug").on("click", Message.Removed({ sku: "mug" })).children("Remove mug")
      )
    )
})
