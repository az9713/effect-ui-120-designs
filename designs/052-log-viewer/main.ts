/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { VirtualList, VirtualListScrollTarget } from "effect/ui/kit"

const COUNT = 100_000

const Message = UiSchema.TaggedEnum({
  EditedJump: { text: Schema.String },
  ClickedJump: {}
})

const detail = (index: number) => {
  const extra = index % 5
  if (extra === 0) return "Sample span covers two extra lines of a measured row."
  if (extra === 1) return "Sample span adds one extra line."
  return ""
}

export const LogViewer = Html.component({
  name: "LogViewer",
  model: Schema.Struct({
    text: Schema.String,
    index: Schema.Number,
    token: Schema.Number
  }),
  message: Message
}).make({
  init: () => ({ text: "0", index: 0, token: 0 }),
  update: {
    EditedJump: ($, { text }) => $.evolve({ text }),
    ClickedJump: ($) => {
      const index = Math.min(COUNT - 1, Math.max(0, Number.parseInt($.model.text, 10) || 0))
      return $.evolve({ index, token: (token) => token + 1 })
    }
  },
  head: () => [Head.title("Log viewer")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · VirtualList"),
      h.h1.children("Log viewer"),
      h.p.class("muted").children("100,000 measured rows. Only the window on screen is in the DOM."),
      h.form.class("toolbar").attr("novalidate", "").on("submit", Message.ClickedJump(), { preventDefault: "always" }).children(
        h.label.children(
          "Jump to row",
          h.input
            .attr("type", "number")
            .attr("min", "0")
            .attr("max", String(COUNT - 1))
            .attr("inputmode", "numeric")
            .attr("aria-label", "Row number")
            .value(model.text)
            .on("input", ({ value }) => Message.EditedJump({ text: value }))
        ),
        h.button.class("primary").attr("type", "submit").children("Jump")
      ),
      VirtualList(h, {
        props: {
          count: COUNT,
          itemSize: 52,
          measure: true,
          overscan: 4,
          ...(model.token === 0
            ? {}
            : {
              scrollTo: {
                target: VirtualListScrollTarget.Index({ index: model.index }),
                id: model.token
              }
            })
        },
        onEmit: { Scrolled: () => undefined },
        view: (virtualList) =>
          h.div.children(
            h.p.class("meta").attr("data-window", String(virtualList.items.length)).children(
              `Window ${virtualList.items.length} of ${COUNT} rows`
            ),
            virtualList.viewport(h.div.class("scroller")).children(
              virtualList.list(h.ul.class("rows")).children(
                virtualList.items.map((index) => {
                  const note = detail(index)
                  return virtualList.item({
                    element: h.li.class("row").key(String(index)),
                    index
                  }).children(
                    h.strong.children(`Row ${index}`),
                    note === "" ? null : h.p.children(note)
                  )
                })
              )
            )
          )
      })
    )
})

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(LogViewer, {}, root)).pipe(Effect.runFork)
