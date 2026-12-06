/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { Story } from "effect/ui/testing"
import { Message, Reload, ShippedResults } from "./Releases.ts"

describe("081 Shipped query results", () => {
  it.effect("counts only the fetches the browser runs", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(ShippedResults, {})
      s.keepPending("releases")
      s.send(Message.Fetched({ where: "server" }))
      s.send(Message.Fetched({ where: "browser" }))
      assert.strictEqual(s.model.browserFetches, 1)
    }))

  it.effect("the refetch button runs the Reload Command", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(ShippedResults, {})
      s.keepPending("releases")
      s.send(Message.ClickedReload()).expectExact(Reload).resolve(Reload, undefined as never)
    }))

  // live clock: the fetcher sleeps 200 ms, as it does in the build.
  it.live("the server render ships the settled entry and a 0 counter", () =>
    Effect.gen(function*() {
      const page = yield* HtmlServer.renderToHtml(ShippedResults, {}, { static: true })
      assert.include(page.html, "Offline drafts")
      assert.include(page.html, ">0<")
      assert.include(JSON.stringify(page.state["~query"]), "releases/ListReleases")
    }))
})
