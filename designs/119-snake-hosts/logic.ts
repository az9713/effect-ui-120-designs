/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * No host import. The web and terminal views share this Model, `reduce` and
 * the timer Subscription.
 */
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"

export const SIZE = 12
export const TICK = "180 millis"

export const Dir = Schema.Literals(["up", "down", "left", "right"])
export type Dir = typeof Dir.Type
const Cell = Schema.Struct({ x: Schema.Number, y: Schema.Number })
export type Cell = typeof Cell.Type

export const SnakeModel = Schema.Struct({
  body: Schema.Array(Cell),
  dir: Dir,
  next: Dir,
  food: Cell,
  seed: Schema.Number,
  score: Schema.Number,
  ticks: Schema.Number,
  state: Schema.Literals(["running", "paused", "over"])
})
export type SnakeModel = typeof SnakeModel.Type

export const Message = UiSchema.TaggedEnum({
  Ticked: {},
  Turned: { dir: Dir },
  ToggledPause: {},
  Restarted: {}
})
export type Message = typeof Message.Type

// A small deterministic generator, so a test and both hosts see the same food.
const nextSeed = (seed: number) => (seed * 1103515245 + 12345) % 2147483648
const placeFood = (body: ReadonlyArray<Cell>, seed: number): { food: Cell; seed: number } => {
  let s = seed
  for (let i = 0; i < 500; i++) {
    s = nextSeed(s)
    const food = { x: s % SIZE, y: Math.floor(s / SIZE) % SIZE }
    if (!body.some((c) => c.x === food.x && c.y === food.y)) return { food, seed: s }
  }
  return { food: { x: 0, y: 0 }, seed: s }
}

// A new game waits, paused, for the player to start it.
export const initSnake = (seed = 7): SnakeModel => {
  const body = [{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }]
  return { body, dir: "right", next: "right", ...placeFood(body, seed), score: 0, ticks: 0, state: "paused" }
}

const opposite: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" }
const delta: Record<Dir, Cell> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }

export const reduce = (model: SnakeModel, message: Message): SnakeModel => {
  switch (message._tag) {
    case "Restarted":
      return initSnake(model.seed)
    case "ToggledPause":
      return model.state === "over" ? model : { ...model, state: model.state === "running" ? "paused" : "running" }
    case "Turned":
      // A turn applies on the next tick; turning back onto the neck is ignored.
      return model.state !== "running" || message.dir === opposite[model.dir] ? model : { ...model, next: message.dir }
    case "Ticked": {
      if (model.state !== "running") return model
      const dir = model.next
      const head = model.body[0]!
      const moved = { x: head.x + delta[dir].x, y: head.y + delta[dir].y }
      const eats = moved.x === model.food.x && moved.y === model.food.y
      const body = eats ? model.body : model.body.slice(0, -1)
      const hitsWall = moved.x < 0 || moved.y < 0 || moved.x >= SIZE || moved.y >= SIZE
      const hitsSelf = body.some((c) => c.x === moved.x && c.y === moved.y)
      if (hitsWall || hitsSelf) return { ...model, dir, state: "over", ticks: model.ticks + 1 }
      const grown = [moved, ...body]
      const fed = eats ? placeFood(grown, model.seed) : { food: model.food, seed: model.seed }
      return { ...model, body: grown, dir, ...fed, score: model.score + (eats ? 1 : 0), ticks: model.ticks + 1 }
    }
  }
}

/** The shared timer. Each host lists it only while the game runs. */
export const timer = Subscription.make("snake-tick", Stream.tick(TICK).pipe(Stream.drop(1), Stream.map(() => Message.Ticked())))

/** The board as text rows: `@` head, `o` body, `*` food, `.` empty. Both hosts can show it. */
export const rows = (model: SnakeModel): ReadonlyArray<string> =>
  Array.from({ length: SIZE }, (_, y) =>
    Array.from({ length: SIZE }, (_, x) => {
      const i = model.body.findIndex((c) => c.x === x && c.y === y)
      return i === 0 ? "@" : i > 0 ? "o" : model.food.x === x && model.food.y === y ? "*" : "."
    }).join("")
  )

export const statusOf = (model: SnakeModel) =>
  model.state === "over" ? `Game over. Score ${model.score}.` : model.state === "paused" ? (model.ticks === 0 ? "Ready. Press start." : `Paused. Score ${model.score}.`) : `Score ${model.score}.`
