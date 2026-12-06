/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Cause, Clock, Context, Effect, Layer, PubSub, Schedule, Schema, Stream } from "effect"
import { Command, Component, Head, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// ── Ticker: proof that the page keeps running ──────────────────────────────

const TickerMessage = UiSchema.TaggedEnum({ Ticked: {} })
const ticks = Subscription.make("tick", Stream.tick("1 second").pipe(Stream.map(() => TickerMessage.Ticked())))

export const Ticker = Html.component({
  name: "Ticker",
  model: Schema.Struct({ seconds: Schema.Number }),
  message: TickerMessage
}).make({
  init: () => ({ seconds: -1 }),
  subscriptions: () => [ticks],
  update: { Ticked: ($) => $.evolve({ seconds: (n) => n + 1 }) },
  view: (h, model) =>
    h.section.class("card").attr("aria-labelledby", "ticker-h").children(
      h.h2.attr("id", "ticker-h").children("Uptime"),
      h.p.class("big").children(`${Math.max(0, model.seconds)} s`),
      h.p.class("muted").children("A Subscription ticks every second. It never stops when another card fails.")
    )
})

// ── Sync: a Command with an error Schema, retried on a Schedule ────────────

export class SyncError extends Schema.TaggedError<SyncError>()("SyncError", {
  reason: Schema.String,
  attempts: Schema.Number
}) {}

interface Attempt {
  readonly n: number
  readonly ok: boolean
  readonly at: number
}
class Attempts extends Context.Service<Attempts, PubSub.PubSub<Attempt>>()("isolation/Attempts") {
  static readonly layer = Layer.effect(Attempts, PubSub.unbounded<Attempt>())
}

export const RETRIES = 3
export class SyncInventory extends Command.Service<SyncInventory>()("isolation/SyncInventory", {
  args: { failFirst: Schema.Number },
  success: Schema.Struct({ items: Schema.Number, attempts: Schema.Number }),
  error: SyncError
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const attempts = yield* Attempts
    return ({ failFirst }) =>
      Effect.gen(function*() {
        const started = yield* Clock.currentTimeMillis
        let n = 0
        // One attempt: the fake server fails the first `failFirst` calls.
        const attempt = Effect.gen(function*() {
          n++
          yield* Effect.sleep("250 millis")
          const at = (yield* Clock.currentTimeMillis) - started
          const ok = n > failFirst
          yield* PubSub.publish(attempts, { n, ok, at })
          if (!ok) return yield* new SyncError({ reason: "The server answered 503.", attempts: n })
          return { items: 42, attempts: n }
        })
        return yield* attempt.pipe(Effect.retry({ schedule: Schedule.spaced("400 millis"), times: RETRIES }))
      })
  }))
}

const AttemptRow = Schema.Struct({ n: Schema.Number, ok: Schema.Boolean, at: Schema.Number })
export const SyncMessage = UiSchema.TaggedEnum({
  Picked: { failFirst: Schema.Number },
  ClickedSync: {},
  Attempted: { attempt: AttemptRow },
  Synced: { items: Schema.Number, attempts: Schema.Number },
  SyncFailed: { reason: Schema.String, attempts: Schema.Number }
})

const attemptEvents = Subscription.make(
  "attempts",
  Stream.unwrap(Effect.gen(function*() {
    return Stream.fromPubSub(yield* Attempts)
  })).pipe(Stream.map((attempt) => SyncMessage.Attempted({ attempt })))
)

export const SyncCard = Html.component({
  name: "SyncCard",
  model: Schema.Struct({
    failFirst: Schema.Number,
    status: Schema.Literals(["idle", "running", "ok", "failed"]),
    note: Schema.String,
    attempts: Schema.Array(AttemptRow)
  }),
  message: SyncMessage
}).make({
  init: () => ({ failFirst: 2, status: "idle" as const, note: "", attempts: [] }),
  subscriptions: () => [attemptEvents],
  update: {
    Picked: ($, { failFirst }) => $.evolve({ failFirst: () => failFirst }),
    ClickedSync: ($) =>
      $.set({ ...$.model, status: "running", note: "", attempts: [] }).run(
        SyncInventory.make({ failFirst: $.model.failFirst }).pipe(
          Command.match({
            onSuccess: ({ items, attempts }) => SyncMessage.Synced({ items, attempts }),
            onFailure: (error) => SyncMessage.SyncFailed({ reason: error.reason, attempts: error.attempts })
          })
        )
      ),
    Attempted: ($, { attempt }) => $.evolve({ attempts: (rows) => [...rows, attempt] }),
    Synced: ($, { items, attempts }) =>
      $.evolve({ status: () => "ok" as const, note: () => `Synced ${items} items after ${attempts} attempt${attempts === 1 ? "" : "s"}.` }),
    SyncFailed: ($, { reason, attempts }) =>
      $.evolve({ status: () => "failed" as const, note: () => `Gave up after ${attempts} attempts. ${reason}` })
  },
  view: (h, model) =>
    h.section.class("card").attr("aria-labelledby", "sync-h").children(
      h.h2.attr("id", "sync-h").children("Inventory sync"),
      h.p.class("muted").children(
        `A Command with an error Schema. Each failure is retried every 400 ms, ${RETRIES} times at most. A typed failure becomes a message, not a crash.`
      ),
      h.fieldset.children(
        h.legend.children("The fake server fails"),
        h.div.class("choices").children(
          [0, 2, 5].map((n) =>
            h.label.key(String(n)).children(
              h.input.attrs({ type: "radio", name: "fail-first" }).checked(model.failFirst === n)
                .on("change", SyncMessage.Picked({ failFirst: n })),
              ` ${n} time${n === 1 ? "" : "s"}`
            )
          )
        )
      ),
      h.button.class("primary").disabled(model.status === "running").on("click", SyncMessage.ClickedSync()).children(
        model.status === "running" ? "Syncing…" : "Sync"
      ),
      h.ol.class("attempts").attr("aria-label", "Attempts").children(
        model.attempts.map((a) =>
          h.li.key(String(a.n)).children(
            h.span.children(`Attempt ${a.n} at ${a.at} ms`),
            h.span.class(a.ok ? "ok" : "bad").children(a.ok ? "200 OK" : "503")
          )
        )
      ),
      h.p.class(model.status).attr("role", "status").children(model.note)
    )
})

// ── Buggy card: a defect in update or view fails only this card ────────────

export const BuggyMessage = UiSchema.TaggedEnum({ Added: {}, ClickedThrowUpdate: {}, ClickedThrowView: {} })

export const BuggyCard = Html.component({
  name: "BuggyCard",
  model: Schema.Struct({ count: Schema.Number, breakView: Schema.Boolean }),
  message: BuggyMessage
}).make({
  init: () => ({ count: 0, breakView: false }),
  update: {
    Added: ($) => $.evolve({ count: (n) => n + 1 }),
    ClickedThrowUpdate: () => {
      throw new Error("update threw: a bug in the counter")
    },
    ClickedThrowView: ($) => $.evolve({ breakView: () => true })
  },
  view: (h, model) => {
    if (model.breakView) throw new Error("view threw: a bug in the counter's markup")
    return h.section.class("card").attr("aria-labelledby", "buggy-h").children(
      h.h2.attr("id", "buggy-h").children("Counter with a bug"),
      h.p.class("big").children(String(model.count)),
      h.div.class("actions").children(
        h.button.on("click", BuggyMessage.Added()).children("Add one"),
        h.button.class("danger").on("click", BuggyMessage.ClickedThrowUpdate()).children("Throw in update"),
        h.button.class("danger").on("click", BuggyMessage.ClickedThrowView()).children("Throw in view")
      )
    )
  }
})

// ── The page: every child is a failure boundary ─────────────────────────────

export const PageMessage = UiSchema.TaggedEnum({
  FailedCard: { message: Schema.String },
  ClickedRestart: {}
})

const messageOf = (cause: Cause.Cause<unknown>) => {
  const error = Cause.squash(cause)
  return error instanceof Error ? error.message : String(error)
}

export const IsolationPage = Html.component({
  name: "IsolationPage",
  model: Schema.Struct({ generation: Schema.Number, failures: Schema.Array(Schema.String) }),
  message: PageMessage
}).make({
  init: () => ({ generation: 0, failures: [] }),
  update: {
    FailedCard: ($, { message }) => $.evolve({ failures: (rows) => [...rows, message] }),
    // A failed child stays failed until its key changes.
    ClickedRestart: ($) => $.evolve({ generation: (n) => n + 1 })
  },
  head: () => [Head.title("Failure isolation")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Errors"),
      h.h1.children("Failure isolation"),
      h.p.class("muted").children(
        "Three cards, three components. Make the sync fail: it retries, then reports the typed error as a message. Throw in the counter: only that card fails, and the uptime keeps counting."
      ),
      h.div.class("grid").children(
        Ticker(h, {}),
        SyncCard(h, {}),
        BuggyCard(h, {
          key: String(model.generation),
          onFailure: (failure) => PageMessage.FailedCard({ message: messageOf(failure.cause) }),
          fallback: (result) =>
            h.section.class("card failed-card").attr("role", "alert").children(
              h.h2.children("This card failed"),
              h.p.children(result._tag === "Failure" ? messageOf(result.cause) : "Loading"),
              h.p.class("muted").children("Its Model and Scope are gone. The other cards keep running."),
              h.button.class("primary").on("click", PageMessage.ClickedRestart()).children("Restart the card")
            )
        })
      ),
      h.h2.children("Failures the page heard about"),
      model.failures.length === 0
        ? h.p.class("muted").children("None yet.")
        : h.ol.class("failures").children(model.failures.map((m, i) => h.li.key(String(i)).children(m)))
    )
}).pipe(Component.provide(SyncInventory.layer.pipe(Layer.provideMerge(Attempts.layer))))
