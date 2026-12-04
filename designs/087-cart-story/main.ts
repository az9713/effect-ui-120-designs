/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Cart } from "./Cart.ts"

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(Cart, {}, root)).pipe(Effect.runFork)
