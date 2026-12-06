/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { type Dir, initSnake, Message, reduce, SIZE, SnakeModel, statusOf, timer } from "./logic.ts"

// Physical key codes, not `key`: Caps Lock, Shift and AZERTY layouts change `key` ("W", "z").
const codeDir: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right"
}

export const keyMessage = (code: string): Message | undefined => {
  if (code === "Space" || code === "KeyP") return Message.ToggledPause()
  if (code === "KeyR") return Message.Restarted()
  const dir = codeDir[code]
  return dir === undefined ? undefined : Message.Turned({ dir })
}

export const SnakeWeb = Html.component({ name: "SnakeWeb", model: SnakeModel, message: Message }).make({
  init: () => initSnake(),
  update: ($, message) => reduce($.model, message),
  subscriptions: ($) => [
    $.model.state === "running" && timer,
    HtmlSubscription.onDocument("keydown", ({ code }) => keyMessage(code), { preventDefault: true })
  ],
  head: () => [Head.title("Snake on two hosts")],
  view: (h, model) => {
    const cells = []
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = model.body.findIndex((c) => c.x === x && c.y === y)
        const kind = i === 0 ? "head" : i > 0 ? "body" : model.food.x === x && model.food.y === y ? "food" : ""
        cells.push(h.div.key(`${x}-${y}`).class(`cell ${kind}`))
      }
    }
    const pad = (dir: Dir, label: string) => h.button.attr("aria-label", `Turn ${dir}`).on("click", Message.Turned({ dir })).children(label)
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Hosts"),
      h.h1.children("Snake on two hosts"),
      h.p.class("muted").children(
        "The Model, the update and the timer Subscription live in logic.ts, with no host import. This page and the terminal frames run the same code. Arrows or WASD turn; Space pauses; R restarts."
      ),
      h.p.class("status").attr("role", "status").children(`${statusOf(model)} Tick ${model.ticks}.`),
      h.div.class("board").attr("role", "img").attr("aria-label", `Snake board, ${SIZE} by ${SIZE}. ${statusOf(model)}`).children(cells),
      h.div.class("pad").children(
        pad("up", "↑"), pad("left", "←"), pad("down", "↓"), pad("right", "→")
      ),
      h.div.class("row").children(
        h.button.disabled(model.state === "over").on("click", Message.ToggledPause()).children(model.state === "paused" ? (model.ticks === 0 ? "Start" : "Resume") : "Pause"),
        h.button.class("primary").on("click", Message.Restarted()).children("Restart")
      )
    )
  }
})
