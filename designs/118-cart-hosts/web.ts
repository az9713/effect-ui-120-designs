/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Line, Message, reduce, totalOf } from "./logic.ts"

const WebMessage = UiSchema.TaggedEnum({
  Added: { sku: Schema.String },
  Removed: { sku: Schema.String },
  ClickedPlace: {},
  ClickedNew: {}
})

const money = (value: number) => `$${value.toFixed(2)}`

const receiptOf = (lines: ReadonlyArray<Line>) =>
  `Order placed: ${lines.map((line) => `${line.qty} × ${line.name}`).join(", ")}, total ${money(totalOf({ lines }))}`

export const CartWeb = Html.component({
  name: "CartWeb",
  model: Schema.Struct({
    lines: Schema.Array(Line),
    receipt: Schema.String
  }),
  message: WebMessage
}).make({
  init: () => ({ lines: [], receipt: "" }),
  update: ($, message) => {
    if (message._tag === "ClickedPlace") {
      if ($.model.lines.length === 0) return $.model
      return $.evolve({ receipt: receiptOf($.model.lines), lines: [] })
    }
    if (message._tag === "ClickedNew") return $.evolve({ lines: [], receipt: "" })
    const next = reduce(
      { lines: $.model.lines },
      message._tag === "Added" ? Message.Added({ sku: message.sku }) : Message.Removed({ sku: message.sku })
    )
    return $.evolve({ lines: next.lines, receipt: "" })
  },
  view: (h, model) => {
    const hasMug = model.lines.some((line) => line.sku === "mug")
    const empty = model.lines.length === 0
    return h.main.class("page").attr("data-total", String(totalOf({ lines: model.lines }))).children(
      h.p.class("kicker").children("Effect UI · web view"),
      h.h1.children("Cart"),
      h.p.class("muted").children("Add a mug or a notebook, then place the order."),
      model.receipt === ""
        ? null
        : h.section.class("card").children(
          h.h2.attr("id", "order-placed").attr("tabindex", "-1").children("Order placed"),
          h.p.children(model.receipt),
          h.button.on("click", WebMessage.ClickedNew()).children("Start a new order")
        ),
      empty && model.receipt === ""
        ? h.p.class("empty").children("Your cart is empty.")
        : h.ul.children(model.lines.map((line) => h.li.key(line.sku).children(`${line.qty} × ${line.name}`))),
      h.p.attr("role", "status").children(`Total ${money(totalOf({ lines: model.lines }))}`),
      h.div.class("row").children(
        h.button.attr("id", "add-mug").attr("data-action", "add-mug").on("click", WebMessage.Added({ sku: "mug" })).children("Add mug"),
        h.button.attr("data-action", "add-notebook").on("click", WebMessage.Added({ sku: "notebook" })).children("Add notebook"),
        h.button.attr("data-action", "remove-mug").disabled(!hasMug).on("click", WebMessage.Removed({ sku: "mug" })).children("Remove mug"),
        h.button.class("primary").attr("data-action", "place").disabled(empty).on("click", WebMessage.ClickedPlace()).children("Place order")
      )
    )
  }
})

if (typeof document !== "undefined") {
  document.addEventListener("focusout", (event) => {
    const button = event.target
    if (!(button instanceof HTMLButtonElement)) return
    if (event.relatedTarget instanceof HTMLElement) return
    const label = button.textContent?.trim() ?? ""
    setTimeout(() => {
      if (document.activeElement !== document.body) return
      if (label === "Place order") document.getElementById("order-placed")?.focus()
      if (label === "Start a new order") document.getElementById("add-mug")?.focus()
    }, 0)
  })
}
