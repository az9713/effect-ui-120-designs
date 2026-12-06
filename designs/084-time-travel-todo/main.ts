/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Effect, Layer, Schema } from "effect"
import { Component } from "effect/ui"
import { BrowserHost } from "effect/ui/html"
import { SaveTodos, STORE_KEY, Todo, TodoApp } from "./Todo.ts"

const readSaved = () => {
  try {
    return Schema.decodeUnknownSync(Schema.Array(Todo))(JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]"))
  } catch {
    return []
  }
}

const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(TodoApp.pipe(Component.provide(SaveTodos.layer)), { saved: readSaved() }, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
