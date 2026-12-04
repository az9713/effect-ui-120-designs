/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { OpenTui, OpenTuiCommand, OpenTuiSubscription } from "@effect/ui-opentui"

const Message = UiSchema.TaggedEnum({
  UpdatedDraft: { value: Schema.String },
  SubmittedDraft: {},
  ChangedSelection: { index: Schema.Number },
  SwitchedFocus: {},
  Scrolled: { delta: Schema.Number },
  ScrollSettled: {}
})

const seed = Array.from({ length: 12 }, (_, index) => `Sample task ${index + 1}`)
const Tasks = OpenTui.ref("tasks", "scrollbox")

export const TaskBoard = OpenTui.component({
  name: "TaskBoard",
  model: Schema.Struct({
    draft: Schema.String,
    items: Schema.Array(Schema.String),
    selected: Schema.Number,
    focus: Schema.Literals(["input", "select", "list"])
  }),
  message: Message
}).make({
  init: () => ({ draft: "", items: seed, selected: 0, focus: "input" as const }),
  update: {
    UpdatedDraft: ($, { value }) => $.evolve({ draft: value }),
    SubmittedDraft: ($) =>
      $.model.draft.trim() === ""
        ? $.model
        : $.evolve({
          draft: "",
          items: (items) => [...items, $.model.draft.trim()],
          selected: $.model.items.length
        }),
    ChangedSelection: ($, { index }) => $.evolve({ selected: index }),
    SwitchedFocus: ($) =>
      $.evolve({
        focus: (focus) => focus === "input" ? "select" : focus === "select" ? "list" : "input"
      }),
    Scrolled: ($, { delta }) => $.run(OpenTuiCommand.scrollBy(Tasks, { x: 0, y: delta }, () => Message.ScrollSettled())),
    ScrollSettled: ($) => $.model
  },
  subscriptions: () => [
    OpenTuiSubscription.shortcuts([
      { key: "tab", message: Message.SwitchedFocus(), whileTyping: true },
      { key: "j", message: Message.Scrolled({ delta: 1 }) },
      { key: "k", message: Message.Scrolled({ delta: -1 }) }
    ])
  ],
  head: ({ model }) => [Head.title(`Tasks (${model.items.length})`)],
  view: (h, model) =>
    h.box.style({ border: true, flexDirection: "column", padding: 1, width: "100%", height: "100%" }).title("Tasks").children(
      h.input.placeholder("New task").value(model.draft)
        .focused(model.focus === "input")
        .on("input", ({ value }) => Message.UpdatedDraft({ value }))
        .on("enter", Message.SubmittedDraft()),
      h.select.style({ height: 5 })
        .options(model.items.map((name) => ({ name, description: "task" })))
        .selectedIndex(model.selected)
        .focused(model.focus === "select")
        .on("selectionChanged", ({ index }) => Message.ChangedSelection({ index })),
      h.scrollbox.ref(Tasks).style({ height: 8 }).focused(model.focus === "list").children(
        model.items.map((name) => h.text(name))
      ),
      h.text("Focus: ", model.focus),
      h.text(h.b("Tab"), " moves focus   ", h.b("j"), "/", h.b("k"), " scroll the list")
    )
})
