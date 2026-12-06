/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { Router } from "effect/ui"
import { Story } from "effect/ui/testing"
import { AppRoute, Message, search, UrlSearch } from "./Search.ts"

const at = (url: string) => Option.getOrThrow(AppRoute.parse(url))

describe("068 Search with URL state", () => {
  it("the URL holds only what differs from the defaults", () => {
    assert.strictEqual(AppRoute.print(at("/")), "/")
    assert.strictEqual(AppRoute.print(at("/?q=river&sort=year&page=2")), "/?q=river&sort=year&page=2")
    assert.strictEqual(AppRoute.print(at("/?sort=title&page=1")), "/")
  })

  it("a bad page or order in the URL falls back to the default", () => {
    const route = at("/?sort=price&page=-3")
    assert.deepStrictEqual(route._tag === "Search" && route.search, { q: "", sort: "title", page: 1 })
  })

  it("search sorts, filters and pages", () => {
    assert.strictEqual(search("river", "title", 1).total, 12)
    assert.strictEqual(search("river", "title", 3).items.length, 0)
    const years = search("", "year", 1).items.map((b) => b.year)
    assert.deepStrictEqual(years, [...years].sort((a, b) => a - b))
  })

  it.effect("typing patches the URL and resets the page", () =>
    Effect.gen(function*() {
      const route = at("/?q=ri&page=2")
      const s = yield* Story.make(UrlSearch, { route })
      s.keepPending("hits")
      s.send(Message.Typed({ q: "riv" })).expectExact(
        Router.patchSearch(AppRoute, route as Extract<typeof route, { _tag: "Search" }>, { q: "riv", page: undefined }, { history: "replace" })
      ).resolve(Router.PatchSearch, "navigated")
    }))
})
