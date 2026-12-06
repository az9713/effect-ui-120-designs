/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { OpenTui, OpenTuiSubscription } from "@effect/ui-opentui"
import { initSnake, Message, reduce, rows, SnakeModel, statusOf, timer } from "./logic.ts"

export const SnakeTui = OpenTui.component({ name: "SnakeTui", model: SnakeModel, message: Message }).make({
  init: () => initSnake(),
  update: ($, message) => reduce($.model, message),
  subscriptions: ($) => [
    $.model.state === "running" && timer,
    OpenTuiSubscription.shortcuts([
      { key: "w", message: Message.Turned({ dir: "up" }) },
      { key: "s", message: Message.Turned({ dir: "down" }) },
      { key: "a", message: Message.Turned({ dir: "left" }) },
      { key: "d", message: Message.Turned({ dir: "right" }) },
      { key: "p", message: Message.ToggledPause() },
      { key: "r", message: Message.Restarted() }
    ])
  ],
  view: (h, model) =>
    h.box.style({ border: true, flexDirection: "column", padding: 1 }).title("Snake").children(
      ...rows(model).map((row) => h.text(row.split("").join(" "))),
      h.text(`${statusOf(model)} Tick ${model.ticks}.`),
      h.text(h.b("wasd"), " turn  ", h.b("p"), " pause  ", h.b("r"), " restart")
    )
})
