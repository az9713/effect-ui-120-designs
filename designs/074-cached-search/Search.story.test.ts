/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { CachedSearch, cacheHits, Message, RememberSearch } from "./Search.ts"

const call = (id: number, trigger: string, end: "running" | "done" | "cancelled") =>
  ({ id, query: "search" as const, label: `"q${id}"`, trigger, end, ms: 10 })

describe("074 Cached live search", () => {
  it.effect("counts a search only when the trimmed text changes", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(CachedSearch, { initial: "", offline: false })
      // "r " has the same args as "r", so it needs no new result.
      s.send(Message.Typed({ q: "r" })).loaded("results", []).expectExact(RememberSearch).resolve(RememberSearch, undefined as never)
      s.send(Message.Typed({ q: "r " })).expectExact(RememberSearch).resolve(RememberSearch, undefined as never)
      s.send(Message.Typed({ q: "ri" })).loaded("results", []).expectExact(RememberSearch).resolve(RememberSearch, undefined as never)
      assert.strictEqual(s.model.searches, 2)
    }))

  it.effect("updates a network call in place when it ends", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(CachedSearch, { initial: "", offline: false })
      s.send(Message.Net({ call: call(1, "watch", "running") }))
      s.send(Message.Net({ call: call(1, "watch", "cancelled") }))
      assert.deepStrictEqual(s.model.calls.map((c) => c.end), ["cancelled"])
    }))

  it("a cache hit is a typed search with no typed network call", () => {
    assert.strictEqual(cacheHits(3, [call(1, "watch", "done"), call(2, "visibility", "done")]), 2)
    assert.strictEqual(cacheHits(1, [call(1, "watch", "done"), call(2, "watch", "done")]), 0)
  })
})
