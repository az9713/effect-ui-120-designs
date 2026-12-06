/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Command } from "effect/ui"
import { Story } from "effect/ui/testing"
import { Message, Preflight, ReleasePanel, Ship, type SpanRow, Status, waterfall } from "./Release.ts"

const row = (name: string, spanId: string, parentId: string | null, start: number, end: number, traceId = "t1"): SpanRow =>
  ({ name, traceId, spanId, parentId, start, end })

describe("123 One trace across two clicks", () => {
  it("the waterfall draws the newest trace, children under parents", () => {
    const bars = waterfall([
      row("old", "o", null, 0, 5, "t0"),
      row("release/Preflight", "p", null, 100, 200),
      row("check tests", "c", "p", 100, 150),
      row("release/Ship", "s", "p", 900, 1100),
      row("build", "b", "s", 900, 1000)
    ])
    assert.deepStrictEqual(bars.map((b) => [b.row.name, b.depth]), [
      ["release/Preflight", 0],
      ["check tests", 1],
      ["release/Ship", 1],
      ["build", 2]
    ])
    assert.strictEqual(bars[0]!.left, 0)
    assert.strictEqual(bars[2]!.left + bars[2]!.width, 100)
  })

  it.effect("Ship continues the trace Preflight started", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(ReleasePanel, {})
      s.send(Message.ClickedPreflight()).expectExact(Status.set("Preflight running"), Preflight.make())
        .resolve(Status.set("Preflight running"), undefined as never).resolve(Preflight, undefined)
      // Preflight's own run span lands in the Model, and Ship gets it as its parent.
      s.expectExact(Status.set("Ready to ship")).resolve(Status.set("Ready to ship"), undefined as never)
      const held = s.model.preflight
      assert.isNotNull(held)
      s.send(Message.ClickedShip()).expectExact(Status.set("Shipping v1.7"), Ship.make({ version: "1.7" }).pipe(Command.withParentSpan(held)))
      assert.strictEqual(s.model.phase, "shipping")
      s.resolve(Status.set("Shipping v1.7"), undefined as never).resolve(Ship, undefined)
        .expectExact(Status.set("Live: v1.7")).resolve(Status.set("Live: v1.7"), undefined as never)
      assert.strictEqual(s.model.version, 8)
      assert.strictEqual(s.model.ship?.traceId, held.traceId)
    }))
})
