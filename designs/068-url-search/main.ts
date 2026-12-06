/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { AppRoute, UrlSearch } from "./Search.ts"

const root = document.getElementById("root")
if (root) {
  // Hash routes: the page is a static file, so the route goes after `#`.
  BrowserHost.mount(UrlSearch, Router.props(AppRoute), root).pipe(
    Layer.provide(BrowserRouter.layerHash({ routes: AppRoute })),
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
