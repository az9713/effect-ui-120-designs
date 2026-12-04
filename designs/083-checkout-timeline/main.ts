/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  ChangedQty: { qty: Schema.Number },
  EditedCode: { code: Schema.String },
  AppliedCode: {},
  PlacedOrder: {}
})

const price = 24

export const Checkout = Html.component({
  name: "Checkout",
  model: Schema.Struct({
    qty: Schema.Number,
    code: Schema.String,
    discount: Schema.Boolean,
    placed: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ qty: 1, code: "", discount: false, placed: false }),
  update: {
    ChangedQty: ($, { qty }) => $.evolve({ qty: Math.min(9, Math.max(1, qty)) }),
    EditedCode: ($, { code }) => $.evolve({ code }),
    AppliedCode: ($) => $.evolve({ discount: $.model.code.trim().toUpperCase() === "SAMPLE" }),
    PlacedOrder: ($) => $.evolve({ placed: true })
  },
  head: () => [Head.title("Checkout")],
  view: (h, model) => {
    const total = model.qty * price * (model.discount ? 0.9 : 1)
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · DevTools"),
      h.h1.children("Checkout"),
      h.div.class("layout").children(
        h.section.class("card").children(
          h.h2.children("Sample mug"),
          h.p.class("muted").children("Each button sends a message. The inspector floats at its own size, to the right of this checkout on a wide window. Every row shows a Model diff. During time travel the live app runs hidden; Resume restores it."),
          h.div.class("controls").children(
            h.div.class("row").children(
              h.button.attr("aria-label", "Fewer").on("click", Message.ChangedQty({ qty: model.qty - 1 })).children("−"),
              h.span.attr("aria-live", "polite").children(String(model.qty)),
              h.button.attr("aria-label", "More").on("click", Message.ChangedQty({ qty: model.qty + 1 })).children("+")
            ),
            h.div.class("row").children(
              h.input
                .attr("aria-label", "Sample code")
                .value(model.code)
                .on("input", ({ value }) => Message.EditedCode({ code: value })),
              h.button.on("click", Message.AppliedCode()).children("Apply")
            ),
            h.p.class("total").children(`Total ${total.toFixed(2)}`),
            h.button.class("primary").on("click", Message.PlacedOrder()).children("Place order")
          )
        ),
        h.aside.class("card").children(
          h.h2.children("Order"),
          h.p.children(model.discount ? "Sample code applied." : "No code applied."),
          h.p.attr("role", "status").children(model.placed ? "Order recorded." : "Not placed.")
        )
      )
    )
  }
})

const fitInspector = () => {
  const frame = document.querySelector("iframe[data-effect-ui-devtools]")
  if (!(frame instanceof HTMLIFrameElement)) return
  const doc = frame.contentDocument
  if (doc === null || doc.getElementById("pilot-inspector-fit") !== null) return
  const style = doc.createElement("style")
  style.id = "pilot-inspector-fit"
  style.textContent = "@media (max-width: 500px) { .panel { grid-template-rows: auto minmax(0, 1fr); } .panel.pausing { grid-template-rows: auto auto minmax(0, 1fr); } .bar { flex-wrap: wrap; height: auto; row-gap: 4px; } }"
  doc.head.appendChild(style)
}

if (typeof document !== "undefined") {
  const started = Date.now()
  const tick = () => {
    fitInspector()
    if (Date.now() - started < 2000) setTimeout(tick, 50)
  }
  tick()
}

const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(Checkout, {}, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
