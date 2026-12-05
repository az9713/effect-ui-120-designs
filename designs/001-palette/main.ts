/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlSubscription } from "effect/ui/html"
import { Autocomplete, Dialog } from "effect/ui/kit"

const actions = [
  ["new-board", "New board"],
  ["duplicate-board", "Duplicate board"],
  ["toggle-grid", "Toggle grid"],
  ["toggle-guides", "Toggle guides"],
  ["zoom-in", "Zoom in"],
  ["zoom-out", "Zoom out"],
  ["reset-zoom", "Reset zoom"],
  ["group", "Group selection"],
  ["ungroup", "Ungroup selection"],
  ["forward", "Bring forward"],
  ["backward", "Send backward"],
  ["lock", "Lock layer"],
  ["unlock", "Unlock layer"],
  ["export", "Export sample"],
  ["import", "Import sample"]
].map(([value, label]) => ({ value: value!, label: label! }))

const Message = UiSchema.TaggedEnum({
  PressedShortcut: {},
  RequestedOpen: {},
  ClosedPalette: {},
  UpdatedQuery: { value: Schema.String, reason: Schema.String }
})

const runReasons = new Set(["item-press"])

export const Palette = Html.component({
  name: "Palette",
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    last: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, query: "", last: "" }),
  update: {
    PressedShortcut: ($) => $.evolve({ open: true, query: "" }),
    RequestedOpen: ($) => $.evolve({ open: true }),
    ClosedPalette: ($) => $.evolve({ open: false, query: "" }),
    UpdatedQuery: ($, { value, reason }) => {
      const action = actions.find((item) => item.label === value || item.value === value)
      if (action && runReasons.has(reason)) {
        return $.evolve({ open: false, query: "", last: action.label })
      }
      return $.evolve({ query: value, open: true })
    }
  },
  subscriptions: () => [
    HtmlSubscription.shortcuts([
      { key: "k", mod: true, message: Message.PressedShortcut() }
    ])
  ],
  head: () => [Head.title("Palette")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Dialog + Autocomplete"),
      h.h1.children("Palette"),
      h.p.class("muted").children("Ctrl or Command K opens the palette. Arrows and Enter run an action. Esc closes it."),
      h.p.class("status").attr("role", "status").children(
        model.last === "" ? "No action yet." : `Ran: ${model.last}`
      ),
      Dialog(h, {
        props: { open: model.open, modal: "trap-focus", id: "palette" },
        onEmit: {
          RequestedOpen: () => Message.RequestedOpen(),
          RequestedClose: () => Message.ClosedPalette(),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div.children(
            dialog.trigger(
              dialog.finalFocus(
                h.button.attr("id", "palette-trigger").class("primary")
              )
            ).children("Open palette"),
            dialog.portal(h.div.class("portal"))?.children(
              dialog.backdrop(h.div.class("backdrop")),
              dialog.popup(h.div.class("popup")).children(
                dialog.title(h.h2).children("Actions"),
                dialog.description(h.p.class("muted")).children("Filter the list, then press Enter."),
                Autocomplete(h, {
                  props: {
                    open: model.open,
                    value: model.query,
                    items: actions,
                    mode: "list",
                    filter: "contains",
                    autoHighlight: true,
                    modal: false,
                    topLayer: false
                  },
                  onEmit: {
                    RequestedOpen: () => undefined,
                    RequestedClose: ({ reason }) =>
                      reason === "escape-key" ? Message.ClosedPalette() : undefined,
                    Updated: ({ value, reason }) => Message.UpdatedQuery({ value, reason }),
                    Highlighted: () => undefined,
                    Settled: () => undefined
                  },
                  view: (autocomplete) =>
                    h.div.class("finder").children(
                      autocomplete.inputGroup(h.div).children(
                        dialog.initialFocus(
                          autocomplete.input(h.input.attr("aria-label", "Filter actions"))
                        )
                      ),
                      autocomplete.positioner(h.div).children(
                        autocomplete.popup(h.div).children(
                          autocomplete.empty(h.div.class("empty")).children("No matching actions"),
                          autocomplete.list(h.div.class("list")).children(
                            autocomplete.items.map(({ label, value }) =>
                              autocomplete.item({ element: h.div.class("option"), value }).children(label)
                            )
                          )
                        )
                      )
                    )
                }),
                dialog.close(h.button).children("Close")
              )
            )
          )
      })
    )
})

const root = document.getElementById("root")
if (root) {
  Layer.launch(BrowserHost.mount(Palette, {}, root)).pipe(Effect.runFork)
}
