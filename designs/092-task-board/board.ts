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
  ScrollSettled: {},
  Resized: { cols: Schema.Number, rows: Schema.Number }
})

const seed = Array.from({ length: 12 }, (_, index) => `Sample task ${index + 1}`)
const Tasks = OpenTui.ref("tasks", "scrollbox")

export const TaskBoard = OpenTui.component({
  name: "TaskBoard",
  model: Schema.Struct({
    draft: Schema.String,
    items: Schema.Array(Schema.String),
    selected: Schema.Number,
    focus: Schema.Literals(["input", "list"]),
    cols: Schema.Number,
    rows: Schema.Number
  }),
  message: Message
}).make({
  init: () => ({ draft: "", items: seed, selected: 0, focus: "input" as const, cols: 80, rows: 24 }),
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
        focus: (focus) => focus === "input" ? "list" : "input"
      }),
    Scrolled: ($, { delta }) => $.run(OpenTuiCommand.scrollBy(Tasks, { x: 0, y: delta }, () => Message.ScrollSettled())),
    ScrollSettled: ($) => $.model,
    Resized: ($, { cols, rows }) => $.evolve({ cols, rows })
  },
  subscriptions: () => [
    OpenTuiSubscription.shortcuts([
      { key: "tab", message: Message.SwitchedFocus(), whileTyping: true },
      { key: "j", message: Message.Scrolled({ delta: 1 }) },
      { key: "k", message: Message.Scrolled({ delta: -1 }) }
    ]),
    OpenTuiSubscription.onResize(({ width, height }) => Message.Resized({ cols: width, rows: height }))
  ],
  head: ({ model }) => [Head.title(`Tasks (${model.items.length})`)],
  view: (h, model) => {
    const room = Math.max(1, model.rows - 8)
    const selected = model.items[model.selected] ?? "None"
    const lines = model.items.length === 0
      ? ["No tasks yet."]
      : model.items.map((name, index) => index === model.selected ? `> ${name}` : `  ${name}`)
    const guide = [
      `Selected: ${selected}.`,
      "Enter adds the name in the field.",
      "Tab moves between the field and the list.",
      "j scrolls down. k scrolls up.",
      "The marked row is the only selection.",
      "This list is the only copy of the tasks.",
      "A wide terminal gives the guide more room.",
      "Sample names stay placeholders.",
      "The field keeps what you type until Enter.",
      "Enter on an empty field does nothing.",
      "Scrolling does not change the selected row.",
      "The footer repeats the selected name.",
      "Nothing on this board is sent anywhere.",
      "The border grows with the terminal.",
      "At 120 columns the lines use the full width.",
      "At 40 rows the guide fills the spare rows.",
      "Focus stays on the field until you press Tab.",
      "The cursor in the field is ready for a name."
    ]
    for (const line of guide) {
      if (lines.length >= room) break
      lines.push(line)
    }
    return h.box.style({ border: true, flexDirection: "column", padding: 1, width: "100%", height: "100%" }).title("Tasks").children(
      h.input.placeholder("New task").value(model.draft)
        .focused(model.focus === "input")
        .on("input", ({ value }) => Message.UpdatedDraft({ value }))
        .on("enter", Message.SubmittedDraft()),
      h.scrollbox.ref(Tasks).style({ height: room }).focused(model.focus === "list").children(
        lines.map((line) => h.text(line))
      ),
      h.text("Selected: ", selected),
      h.text(h.b("Tab"), " moves focus   ", h.b("j"), "/", h.b("k"), " scroll the list")
    )
  }
})
