/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer } from "effect"
import { Component } from "effect/ui"
import { BrowserHost } from "effect/ui/html"
import { SaveTodos, TodoApp } from "../084-time-travel-todo/Todo.ts"

// The 084 todo app, connected to a local DevTools server so an agent can
// read and drive it over MCP. Run `npx effect-ui-devtools --dispatch` first.
const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(TodoApp.pipe(Component.provide(SaveTodos.layer)), { saved: [] }, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false, server: "http://127.0.0.1:4774" })),
    Layer.launch,
    Effect.runFork
  )
}
