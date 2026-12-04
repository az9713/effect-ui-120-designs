/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { Cart, Message, PlaceOrder, totalOf } from "./Cart.ts"

describe("Cart", () => {
  it.effect("starts empty", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      assert.deepStrictEqual(story.model.lines, [])
      story.expectNone()
    }))

  it.effect("adds and stacks a mug", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      story.send(Message.Added({ sku: "mug" })).send(Message.Added({ sku: "mug" }))
      assert.strictEqual(story.model.lines[0]?.qty, 2)
      assert.strictEqual(totalOf(story.model.lines), 24)
    }))

  it.effect("removes one mug", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      story.send(Message.Added({ sku: "mug" })).send(Message.Removed({ sku: "mug" }))
      assert.deepStrictEqual(story.model.lines, [])
    }))

  it.effect("resolves Place order by hand", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      const command = PlaceOrder.make({ qty: 1 })
      story.send(Message.Added({ sku: "notebook" })).send(Message.ClickedPlace())
      story.expectExact(command).resolve(command, Message.Placed({ qty: 1 }))
      assert.strictEqual(story.model.notice, "Placed 1.")
      assert.deepStrictEqual(story.model.lines, [])
    }))

  it.effect("an empty cart places nothing", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      story.send(Message.ClickedPlace())
      story.expectNone()
      assert.strictEqual(story.model.notice, "Cart is empty.")
    }))
})
