/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { fakeLayer, ShellMessage, SwapShellNoDeps, WeatherApi } from "./Swap.ts"

describe("121 Feature swap", () => {
  it.effect("counts a swap only when the backend changes", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(SwapShellNoDeps, {})
      s.send(ShellMessage.Picked({ backend: "slow" }))
      assert.strictEqual(s.model.swaps, 0)
      s.send(ShellMessage.Picked({ backend: "fake" })).send(ShellMessage.Picked({ backend: "slow" }))
      assert.strictEqual(s.model.swaps, 2)
    }))

  it.effect("the fake Layer answers at once with fixed values", () =>
    Effect.gen(function*() {
      const api = yield* WeatherApi
      const f = yield* api.forecast("Oslo")
      assert.strictEqual(f.source, "In-memory fake Layer")
      assert.deepStrictEqual(f.days.map((d) => d.high), [20, 20, 20])
    }).pipe(Effect.provide(fakeLayer)))
})
