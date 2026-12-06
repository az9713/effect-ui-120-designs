/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const Todo = Schema.Struct({ id: Schema.Number, title: Schema.String, done: Schema.Boolean })
type Todo = typeof Todo.Type
export const STORE_KEY = "effect-ui-084/todos"

export const Message = UiSchema.TaggedEnum({
  Typed: { draft: Schema.String },
  Submitted: {},
  Toggled: { id: Schema.Number },
  Removed: { id: Schema.Number },
  ClearedDone: {},
  SavedTodos: { count: Schema.Number, version: Schema.Number },
  FailedSaveTodos: { version: Schema.Number }
})

// Every change saves the whole list. Queue mode keeps saves in order, so the
// inspector's causal chain shows each click, its save run, and its result.
export class SaveTodos extends Command.Service<SaveTodos>()("todo/SaveTodos", {
  args: { todos: Schema.Array(Todo), version: Schema.Number },
  success: Message,
  mode: "queue"
}) {
  static readonly layer = this.toLayer(({ todos, version }) =>
    Effect.sleep("350 millis").pipe(
      Effect.andThen(Effect.try(() => globalThis.localStorage?.setItem(STORE_KEY, JSON.stringify(todos)))),
      Effect.match({
        onSuccess: () => Message.SavedTodos({ count: todos.length, version }),
        onFailure: () => Message.FailedSaveTodos({ version })
      })
    )
  )
}

export const TodoApp = Html.component({
  name: "TodoApp",
  props: Schema.Struct({ saved: Schema.Array(Todo) }),
  model: Schema.Struct({
    todos: Schema.Array(Todo),
    draft: Schema.String,
    nextId: Schema.Number,
    version: Schema.Number,
    savedVersion: Schema.Number,
    error: Schema.Boolean
  }),
  message: Message
}).make({
  init: ({ props }) => ({
    todos: props.saved,
    draft: "",
    nextId: props.saved.reduce((n, t) => Math.max(n, t.id), 0) + 1,
    version: 0,
    savedVersion: 0,
    error: false
  }),
  update: ($, message) => {
    const change = (todos: ReadonlyArray<Todo>, extra: Partial<typeof $.model> = {}) => {
      const version = $.model.version + 1
      return $.set({ ...$.model, ...extra, todos, version }).run(SaveTodos.make({ todos, version }))
    }
    return Message.match(message, {
      Typed: ({ draft }) => $.set({ ...$.model, draft }),
      Submitted: () => {
        const title = $.model.draft.trim()
        if (title === "") return $.model
        return change([...$.model.todos, { id: $.model.nextId, title, done: false }], { draft: "", nextId: $.model.nextId + 1 })
      },
      Toggled: ({ id }) => change($.model.todos.map((t) => t.id === id ? { ...t, done: !t.done } : t)),
      Removed: ({ id }) => change($.model.todos.filter((t) => t.id !== id)),
      ClearedDone: () => change($.model.todos.filter((t) => !t.done)),
      SavedTodos: ({ version }) => $.set({ ...$.model, savedVersion: Math.max($.model.savedVersion, version), error: false }),
      FailedSaveTodos: () => $.set({ ...$.model, error: true })
    })
  },
  head: () => [Head.title("Time-travel todo")],
  view: (h, model) => {
    const left = model.todos.filter((t) => !t.done).length
    const status = model.error
      ? "The last save failed."
      : model.savedVersion < model.version
        ? `Saving change ${model.version}…`
        : model.version === 0
          ? "Nothing changed yet."
          : `All ${model.version} changes saved.`
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · DevTools"),
      h.h1.children("Time-travel todo"),
      h.ol.class("steps").children(
        h.li.children("Add, tick and remove a few todos. Each change runs a SaveTodos Command (350 ms, queue mode)."),
        h.li.children("Open the inspector (bottom right). Select an older entry and press Time travel."),
        h.li.children("Drag the slider: the page shows the list as it was at each entry. The live app keeps running hidden."),
        h.li.children("Press Resume to get the live page back. The causal chain of a click shows its save run and SavedTodos.")
      ),
      h.form.class("add").on("submit", Message.Submitted()).children(
        h.label.attr("for", "draft").class("sr").children("New todo"),
        h.input.attrs({ id: "draft", placeholder: "What needs doing?", autocomplete: "off" }).value(model.draft)
          .on("input", ({ value }) => Message.Typed({ draft: value })),
        h.button.class("primary").attr("type", "submit").children("Add")
      ),
      h.p.class(model.error ? "status bad" : "status").attr("role", "status").children(status),
      model.todos.length === 0
        ? h.p.class("muted").children("No todos. Add one above.")
        : h.ul.class("todos").attr("aria-label", "Todos").children(
          model.todos.map((t) =>
            h.li.key(String(t.id)).class(t.done ? "done" : "").children(
              h.label.children(
                h.input.attrs({ type: "checkbox" }).checked(t.done).on("change", Message.Toggled({ id: t.id })),
                h.span.children(t.title)
              ),
              h.button.attr("aria-label", `Remove ${t.title}`).on("click", Message.Removed({ id: t.id })).children("Remove")
            )
          )
        ),
      h.div.class("foot").children(
        h.span.children(`${left} left · ${model.todos.length - left} done`),
        h.button.disabled(model.todos.length === left).on("click", Message.ClearedDone()).children("Clear done")
      )
    )
  }
})
