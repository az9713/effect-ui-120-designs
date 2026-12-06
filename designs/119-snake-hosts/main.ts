/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { SnakeWeb } from "./web.ts"

const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(SnakeWeb, {}, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false, exclude: ["Ticked"] })),
    Layer.launch,
    Effect.runFork
  )
}
