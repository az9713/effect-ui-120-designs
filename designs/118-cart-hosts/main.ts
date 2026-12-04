/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { CartWeb } from "./web.ts"

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(CartWeb, {}, root)).pipe(Effect.runFork)
