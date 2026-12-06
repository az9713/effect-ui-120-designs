/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer } from "effect"
import { HtmlHydrate } from "effect/ui/html"
import { ShippedResults } from "./Releases.ts"

document.documentElement.classList.add("is-live")
const root = document.getElementById("root")
const stateNode = document.getElementById("state")
if (root && stateNode?.textContent) {
  const state = JSON.parse(stateNode.textContent)
  Layer.launch(HtmlHydrate.hydrate(ShippedResults, {}, root, state)).pipe(Effect.runFork)
}
