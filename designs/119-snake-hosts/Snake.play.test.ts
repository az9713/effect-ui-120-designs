/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect } from "effect"
import { TestClock } from "effect/testing"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { initSnake, Message, reduce, rows } from "./logic.ts"
import { keyMessage, SnakeWeb } from "./web.ts"

describe("119 Snake logic", () => {
  it("moves one cell per tick and ignores a turn onto its neck", () => {
    const start = reduce(initSnake(), Message.ToggledPause())
    const turned = reduce(start, Message.Turned({ dir: "left" }))
    assert.strictEqual(turned.next, "right")
    const moved = reduce(start, Message.Ticked())
    assert.deepStrictEqual(moved.body[0], { x: 5, y: 6 })
    assert.strictEqual(moved.body.length, 3)
  })

  it("ends the game at the wall", () => {
    let m = reduce(initSnake(), Message.ToggledPause())
    for (let i = 0; i < 12; i++) m = reduce(m, Message.Ticked())
    assert.strictEqual(m.state, "over")
  })

  it("reads the physical key, so Caps Lock and other layouts still turn", () => {
    // Caps Lock W and AZERTY Z both report code "KeyW".
    assert.deepStrictEqual(keyMessage("KeyW"), Message.Turned({ dir: "up" }))
    assert.deepStrictEqual(keyMessage("KeyA"), Message.Turned({ dir: "left" }))
    assert.deepStrictEqual(keyMessage("Space"), Message.ToggledPause())
    assert.deepStrictEqual(keyMessage("KeyR"), Message.Restarted())
    assert.strictEqual(keyMessage("KeyQ"), undefined)
  })

  it("draws the same rows from the same Model", () => {
    assert.strictEqual(rows(initSnake())[6]?.slice(0, 5), "..oo@")
  })
})

layer(TestHost.layer(), { buildPerTest: true })("119 Snake web on TestClock", (it) => {
  it.effect("the timer Subscription ticks every 180 ms and stops on pause", () =>
    Effect.gen(function*() {
      const play = yield* HtmlPlay.make(SnakeWeb, {})
      yield* play.click(HtmlLocator.role("button", { name: "Start" }))
      yield* TestClock.adjust("540 millis")
      yield* play.expect(HtmlLocator.role("status")).toHaveText("Score 0. Tick 3.")
      yield* play.click(HtmlLocator.role("button", { name: "Pause" }))
      yield* TestClock.adjust("2 seconds")
      yield* play.expect(HtmlLocator.role("status")).toHaveText("Paused. Score 0. Tick 3.")
    }))
})
