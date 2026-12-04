/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { CartLogic, Message, totalOf } from "./logic.ts"

describe("CartLogic", () => {
  it.effect("web and terminal share this reduce", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(CartLogic, {})
      story.send(Message.Added({ sku: "mug" }))
        .send(Message.Added({ sku: "notebook" }))
        .send(Message.Removed({ sku: "mug" }))
      assert.deepStrictEqual(
        story.model.lines.map((line) => line.name),
        ["Sample notebook"]
      )
      assert.strictEqual(totalOf(story.model), 8)
    }))
})
