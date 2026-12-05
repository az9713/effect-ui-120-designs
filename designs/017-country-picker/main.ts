/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"

const stems = ["Amber", "Bright", "Cedar", "Dawn", "Ember", "Frost", "Glen", "Harbor", "Ivory", "Juniper"]
const tails = ["arch", "bay", "crest", "dale", "end", "ford", "gate", "holm", "isle", "keep"]
const sides = ["North", "South"]

export const countries = sides.flatMap((side, s) =>
  stems.flatMap((stem, i) =>
    tails.map((tail, j) => {
      const n = s * 100 + i * 10 + j + 1
      const code = `S${String(n).padStart(3, "0")}`
      return { value: code, label: `Sample ${side} ${stem}${tail} (${code})` }
    })
  )
)

const Message = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  Picked: { code: Schema.String },
  Edited: { text: Schema.String, reason: Schema.String }
})

const labelOf = (code: string) => countries.find((item) => item.value === code)?.label ?? "None"

export const CountryPicker = Html.component({
  name: "CountryPicker",
  model: Schema.Struct({
    open: Schema.Boolean,
    code: Schema.String,
    text: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, code: "", text: "" }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false }),
    Picked: ($, { code }) => $.evolve({ code, open: false }),
    Edited: ($, { text, reason }) =>
      reason === "escape-key" || reason === "input-clear"
        ? $.evolve({ open: false })
        : reason === "clear-press"
          ? $.evolve({ text: "", code: "", open: false })
          : $.evolve({ text, open: true })
  },
  head: () => [Head.title("Shipping country")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Combobox"),
      h.h1.children("Shipping country"),
      h.p.class("muted").children(`${countries.length} placeholder countries. Type to filter. Flags are CSS, not images.`),
      h.p.attr("role", "status").children(`Selected: ${model.code === "" ? "none" : labelOf(model.code)}`),
      h.div.class("field").children(
        Combobox(h, {
          props: {
            open: model.open,
            inputValue: model.text,
            value: model.code === "" ? null : model.code,
            items: countries,
            filter: "contains",
            autoHighlight: true,
            id: "country"
          },
          onEmit: {
            RequestedOpen: () => Message.RequestedOpen(),
            RequestedClose: () => Message.RequestedClose(),
            Picked: ({ value }) => Message.Picked({ code: typeof value === "string" ? value : "" }),
            RequestedInputValue: ({ inputValue, reason }) => Message.Edited({ text: inputValue, reason }),
            Highlighted: () => undefined,
            Settled: () => undefined
          },
          view: (combobox) =>
            h.div.children(
              combobox.label(h.div).children("Country"),
              combobox.inputGroup(h.div).children(
                combobox.input(h.input.attr("aria-label", "Filter countries")),
                h.button.attr("type", "button").attr("id", "clear-country").on("click", () =>
                  Message.Edited({ text: "", reason: "clear-press" })
                ).children("Clear")
              ),
              combobox.positioner(h.div.class("popup")).children(
                combobox.popup(h.div).children(
                  combobox.empty(h.div.class("empty")).children("No matching country"),
                  combobox.list(h.div.class("list")).children(
                    combobox.items.map(({ label, value }) =>
                      combobox.item({ element: h.div.class("option"), value }).children(
                        h.span.class("flag", `f${Number(value.slice(1)) % 6}`).attr("aria-hidden", "true"),
                        h.span.children(label)
                      )
                    )
                  )
                )
              )
            )
        })
      )
    )
})

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(CountryPicker, {}, root)).pipe(Effect.runFork)
