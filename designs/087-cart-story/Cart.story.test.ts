/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { mkdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { Cart, Message, PlaceOrder, receiptOf, totalOf } from "./Cart.ts"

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
      assert.strictEqual(story.model.receipt, "Order placed: 1 × Sample notebook, total $8.00")
      assert.strictEqual(story.model.notice, "")
      assert.deepStrictEqual(story.model.lines, [])
    }))

  it.effect("an empty cart places nothing", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      story.send(Message.ClickedPlace())
      story.expectNone()
      assert.strictEqual(story.model.notice, "Your cart is empty.")
    }))

  it.effect("records each message, the state after it, and the hand-resolved order", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Cart, {})
      const steps: Array<Record<string, unknown>> = []
      const note = (step: string, extra: Record<string, unknown> = {}) => {
        steps.push({
          step,
          lines: story.model.lines.map((line) => `${line.qty} × ${line.name}`),
          notice: story.model.notice,
          receipt: story.model.receipt,
          total: totalOf(story.model.lines),
          ...extra
        })
      }
      note("Initial state")
      story.send(Message.Added({ sku: "mug" }))
      note("Added mug")
      story.send(Message.Added({ sku: "mug" }))
      note("Added mug")
      story.send(Message.Added({ sku: "notebook" }))
      note("Added notebook")
      story.send(Message.ClickedPlace())
      const command = PlaceOrder.make({ qty: 3 })
      story.expectExact(command)
      note("ClickedPlace", { command: "PlaceOrder { qty: 3 } is pending. The test resolves it by hand." })
      story.resolve(command, Message.Placed({ qty: 3 }))
      note("Resolved PlaceOrder by hand", { command: "PlaceOrder resolved with Placed" })
      assert.strictEqual(story.model.receipt, receiptOf([
        { sku: "mug", name: "Sample mug", qty: 2, price: 12 },
        { sku: "notebook", name: "Sample notebook", qty: 1, price: 8 }
      ]))
      mkdirSync(resolve("docs/qa/pilot"), { recursive: true })
      writeFileSync(resolve("docs/qa/pilot/087-story.json"), JSON.stringify(steps, null, 2))
    }))
})
