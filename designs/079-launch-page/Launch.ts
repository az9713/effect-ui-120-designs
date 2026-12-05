/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const Message = UiSchema.TaggedEnum({
  ClickedIncrement: {},
  ClickedReset: {}
})

export const LaunchPage = Html.component({
  name: "LaunchPage",
  model: Schema.Struct({ count: Schema.Number }),
  message: Message
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedIncrement: ($) => $.evolve({ count: (count) => count + 1 }),
    ClickedReset: ($) => $.evolve({ count: 0 })
  },
  head: ({ model }) => [Head.title(`Sample launch: ${model.count}`)],
  view: (h, model) =>
    h.main.class("page").children(
      h.h1.children(
        "Sample launch",
        h.span.class("live-cue").children("Live")
      ),
      h.p.children("This sentence is in the prerendered HTML and can be read with JavaScript off."),
      h.p.class("count-label").attr("id", "launch-count").children("Launch count"),
      h.output.class("output").attr("aria-labelledby", "launch-count").children(String(model.count)),
      h.div.class("row live-only").children(
        h.button.class("primary").on("click", Message.ClickedIncrement()).children("Increment"),
        h.button.on("click", Message.ClickedReset()).children("Reset")
      ),
      h.p.class("kicker").children("Effect UI · HtmlServerVite + HtmlHydrate")
    )
})
