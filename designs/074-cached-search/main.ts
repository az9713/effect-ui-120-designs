/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { QueryPersistence } from "effect/ui"
import { BrowserHost } from "effect/ui/html"
import { CachedSearch, OFFLINE_KEY } from "./Search.ts"

const root = document.getElementById("root")
if (root) {
  const props = {
    initial: localStorage.getItem("effect-ui-074/q") ?? "",
    offline: localStorage.getItem(OFFLINE_KEY) === "1"
  }
  BrowserHost.mount(CachedSearch, props, root).pipe(
    // Saved results load before the first frame, so a reload shows them at once.
    Layer.provide(QueryPersistence.layerKvs({ prefix: "effect-ui-074", maxAge: "7 days", version: "1" })),
    Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
