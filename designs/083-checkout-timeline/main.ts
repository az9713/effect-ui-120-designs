/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Duration, Effect, Layer, Schema } from "effect"
import { Command, Component, Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  // Intent, not a value: update reads the current qty, so two quick clicks count twice.
  ClickedMore: {},
  ClickedFewer: {},
  EditedCode: { code: Schema.String },
  AppliedCode: {},
  ClickedPlaceOrder: {},
  PlacedOrder: {}
})

// A fake order request. It shows in the inspector's Commands tab with its start and its result.
class PlaceOrder extends Command.Service<PlaceOrder>()("checkout/PlaceOrder", {
  args: { qty: Schema.Number, discount: Schema.Boolean },
  success: Message,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(() => Effect.sleep(Duration.millis(600)).pipe(Effect.as(Message.PlacedOrder())))
}

const price = 24

export const Checkout = Html.component({
  name: "Checkout",
  model: Schema.Struct({
    qty: Schema.Number,
    code: Schema.String,
    discount: Schema.Boolean,
    placing: Schema.Boolean,
    placed: Schema.Boolean,
    codeError: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ qty: 1, code: "", discount: false, placing: false, placed: false, codeError: "" }),
  update: {
    ClickedMore: ($) => $.evolve({ qty: Math.min(9, $.model.qty + 1) }),
    ClickedFewer: ($) => $.evolve({ qty: Math.max(1, $.model.qty - 1) }),
    EditedCode: ($, { code }) => $.evolve({ code, codeError: "", discount: false }),
    AppliedCode: ($) => {
      const typed = $.model.code.trim()
      if (typed.toUpperCase() === "SAMPLE") return $.evolve({ discount: true, codeError: "" })
      if (typed === "") return $.evolve({ discount: false, codeError: "Enter a promo code." })
      return $.evolve({ discount: false, codeError: `Code ${typed} isn't valid` })
    },
    ClickedPlaceOrder: ($) =>
      $.model.placing
        ? $.model
        : $.evolve({ placing: true, placed: false }).run(PlaceOrder.make({ qty: $.model.qty, discount: $.model.discount })),
    PlacedOrder: ($) => $.evolve({ placing: false, placed: true })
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
          h.p.class("muted").children("This checkout fills the column. From 1024px the inspector sits beside it. Below that it sits under the order, in the page, and does not cover these controls."),
          h.div.class("controls").children(
            h.div.class("row").children(
              h.button.attr("aria-label", "Fewer").on("click", Message.ClickedFewer()).children("−"),
              h.span.attr("aria-live", "polite").children(String(model.qty)),
              h.button.attr("aria-label", "More").on("click", Message.ClickedMore()).children("+")
            ),
            h.div.class("code").children(
              h.label.attr("for", "promo-code").children("Promo code"),
              h.p.class("hint").attr("id", "promo-hint").children("Try SAMPLE"),
              h.div.class("row").children(
                h.input
                  .attr("id", "promo-code")
                  .attr("aria-invalid", model.codeError === "" ? "false" : "true")
                  .attr("aria-describedby", model.codeError === "" ? "promo-hint" : "promo-hint promo-error")
                  .value(model.code)
                  .on("input", ({ value }) => Message.EditedCode({ code: value })),
                h.button.on("click", Message.AppliedCode()).children("Apply")
              ),
              model.codeError === ""
                ? null
                : h.p.class("error").attr("id", "promo-error").attr("role", "alert").children(model.codeError)
            ),
            h.p.class("total").children(`Total $${total.toFixed(2)}`),
            h.button.class("primary").disabled(model.placing).on("click", Message.ClickedPlaceOrder()).children(model.placing ? "Placing order…" : "Place order")
          )
        ),
        h.aside.class("card").children(
          h.h2.children("Order"),
          h.p.children(model.discount ? "Sample code applied." : "No code applied."),
          h.p.attr("role", "status").children(model.placing ? "Sending order…" : model.placed ? "Order recorded." : "Not placed.")
        )
      )
    )
  }
}).pipe(Component.provide(PlaceOrder.layer))

const inspectorDark = `
:root {
  color-scheme: dark !important;
  --bg: #1c1c1f !important; --ink: #ededef !important; --muted: #a1a1aa !important; --faint: #92929b !important;
  --line: #2b2b30 !important; --sel: #28282d !important; --bad: #f2766b !important; --open: #e0b04f !important;
  --cmd: #b392f0 !important; --focus: #8ea2ff !important; --sunk: #17171a !important; --str: #9ecbff !important; --num: #79b8ff !important;
}
html, body, #root { height: 100%; background: #1c1c1f !important; color: #ededef !important; }
#root { width: 100% !important; max-width: 100% !important; }
.panel {
  width: 100% !important; max-width: 100% !important; height: 100% !important; max-height: 100% !important; min-width: 0 !important;
  grid-template-rows: auto minmax(0, 1fr) !important;
}
.panel.pausing { grid-template-rows: auto auto minmax(0, 1fr) !important; }
.bar { flex-wrap: wrap; height: auto; row-gap: 4px; }
.headline { white-space: nowrap; }
`
const dockInspector = () => {
  const frame = document.querySelector("iframe[data-effect-ui-devtools]")
  if (!(frame instanceof HTMLIFrameElement)) return
  if (frame.dataset.pilotDocked !== "yes") {
    try {
      if (frame.matches(":popover-open")) frame.hidePopover()
    } catch { /* already closed */ }
    frame.showPopover = () => undefined
    frame.hidePopover = () => undefined
    frame.removeAttribute("popover")
    frame.dataset.pilotDocked = "yes"
  }
  const doc = frame.contentDocument
  if (doc !== null && doc.getElementById("pilot-inspector-fit") === null && doc.head) {
    const style = doc.createElement("style")
    style.id = "pilot-inspector-fit"
    style.textContent = inspectorDark
    doc.head.appendChild(style)
    doc.documentElement.style.colorScheme = "dark"
  }
  if (doc !== null && doc.body) {
    const nameTheLauncher = () => {
      doc.documentElement.lang = "en"
      doc.title = "Effect UI inspector"
      const launcher = doc.querySelector(".launcher")
      if (launcher !== null) {
        const countNode = launcher.querySelector(".launcher-count")
        if (countNode !== null && countNode.getAttribute("aria-hidden") !== "true") countNode.setAttribute("aria-hidden", "true")
        const count = countNode?.textContent?.trim() ?? ""
        const name = count === "" ? "Open the Effect UI inspector" : `Open the Effect UI inspector, ${count}`
        if (launcher.getAttribute("aria-label") !== name) launcher.setAttribute("aria-label", name)
      }
      for (const button of doc.querySelectorAll("button.row-button")) {
        const parts: Array<string> = []
        const walk = (node: Node) => {
          // Keep the spaces between text nodes: "PlaceOrder" + " " + "ended" must not become "PlaceOrderended".
          if (node.nodeType === 3) {
            parts.push(node.textContent ?? "")
            return
          }
          if (node.nodeType === 1 && (node as Element).getAttribute("aria-hidden") === "true") return
          for (const child of node.childNodes) walk(child)
        }
        walk(button)
        const visible = parts.join("").replace(/\s+/g, " ").trim()
        if (visible !== "" && button.getAttribute("aria-label") !== visible) button.setAttribute("aria-label", visible)
      }
      frame.dataset.pilotClosed = doc.querySelector(".panel") === null ? "yes" : "no"
    }
    nameTheLauncher()
    if (doc.body.dataset.pilotNamed !== "yes") {
      doc.body.dataset.pilotNamed = "yes"
      new MutationObserver(nameTheLauncher).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-label"] })
    }
  }
}

if (typeof document !== "undefined") {
  const started = Date.now()
  const tick = () => {
    dockInspector()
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
