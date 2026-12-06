/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { Message, SaveTodos, TodoApp } from "./Todo.ts"

describe("084 Time-travel todo", () => {
  it.effect("each change issues one SaveTodos with the next version", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(TodoApp, { saved: [] })
      s.send(Message.Typed({ draft: "Buy milk" })).send(Message.Submitted()).expectExact(SaveTodos)
      assert.deepStrictEqual(s.pending[0]!.command.args, { todos: [{ id: 1, title: "Buy milk", done: false }], version: 1 })
      s.resolve(SaveTodos, Message.SavedTodos({ count: 1, version: 1 }))
      s.send(Message.Toggled({ id: 1 })).expectExact(SaveTodos)
      assert.strictEqual(s.model.version, 2)
      assert.strictEqual(s.model.savedVersion, 1)
      s.resolve(SaveTodos, Message.SavedTodos({ count: 1, version: 2 }))
      assert.strictEqual(s.model.savedVersion, 2)
    }))

  it.effect("an empty draft adds nothing and saves nothing", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(TodoApp, { saved: [] })
      s.send(Message.Typed({ draft: "   " })).send(Message.Submitted()).expectNone()
      assert.strictEqual(s.model.todos.length, 0)
    }))
})
