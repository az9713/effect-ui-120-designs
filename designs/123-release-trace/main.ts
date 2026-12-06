/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { AtomRegistry } from "effect/reactivity"
import { BrowserHost } from "effect/ui/html"
import { ReleasePanel, StatusBadge, TracingLive } from "./Release.ts"

const badge = document.getElementById("badge")
const panel = document.getElementById("root")
if (badge && panel) {
  // Two roots, one AtomRegistry: the badge sees each write the panel makes.
  Layer.mergeAll(
    BrowserHost.mount(StatusBadge, {}, badge),
    BrowserHost.mount(ReleasePanel, {}, panel)
  ).pipe(
    Layer.provide(AtomRegistry.layer),
    Layer.provide(TracingLive),
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
