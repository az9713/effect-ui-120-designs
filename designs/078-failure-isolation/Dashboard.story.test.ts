/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { SyncCard, SyncError, SyncInventory, SyncMessage } from "./Dashboard.ts"

describe("078 Failure isolation", () => {
  it.effect("a typed sync failure becomes a message", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(SyncCard, {})
      s.send(SyncMessage.Picked({ failFirst: 5 })).send(SyncMessage.ClickedSync()).expectExact(SyncInventory)
      assert.strictEqual(s.model.status, "running")
      s.fail(SyncInventory, new SyncError({ reason: "The server answered 503.", attempts: 4 }))
      assert.strictEqual(s.model.status, "failed")
      assert.strictEqual(s.model.note, "Gave up after 4 attempts. The server answered 503.")
    }))

  it.effect("a success reports its attempt count", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(SyncCard, {})
      s.send(SyncMessage.ClickedSync()).resolve(SyncInventory, { items: 42, attempts: 3 })
      assert.strictEqual(s.model.note, "Synced 42 items after 3 attempts.")
    }))
})
