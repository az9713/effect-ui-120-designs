/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { SwapShell } from "./Swap.ts"

const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(SwapShell, {}, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
