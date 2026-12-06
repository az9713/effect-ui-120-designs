/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Duration, Effect, Layer, Option, Queue, Schema, Stream, Tracer } from "effect"
import { Atom } from "effect/reactivity"
import { Command, Head, Subscription, UiAtom, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// ── Shared state: one Atom, two roots ────────────────────────────────────────
const statusAtom = Atom.make("Idle").pipe(Atom.keepAlive)
export const Status = UiAtom.share(statusAtom, { name: "ReleaseStatus", schema: Schema.String })

// ── A tracer that reports each ended span to the page ────────────────────────
export const SpanRow = Schema.Struct({
  name: Schema.String,
  traceId: Schema.String,
  spanId: Schema.String,
  parentId: Schema.NullOr(Schema.String),
  start: Schema.Number,
  end: Schema.Number
})
export type SpanRow = typeof SpanRow.Type

const listeners = new Set<(row: SpanRow) => void>()
const ms = (ns: bigint) => Number(ns / 1000n) / 1000

// ponytail: wraps the native tracer, keeps nothing; an OTLP exporter replaces it in production.
export const recordingTracer = Tracer.make({
  span(options) {
    const span = Tracer.nativeTracer.span(options)
    const end = span.end.bind(span)
    span.end = (endTime, exit) => {
      end(endTime, exit)
      const parentId = Option.match(span.parent, { onNone: () => null, onSome: (p) => p.spanId })
      const row = { name: span.name, traceId: span.traceId, spanId: span.spanId, parentId, start: ms(options.startTime), end: ms(endTime) }
      listeners.forEach((notify) => notify(row))
    }
    return span
  }
})
export const TracingLive = Layer.succeed(Tracer.Tracer, recordingTracer)

// ── The workflow: two Commands, one trace ────────────────────────────────────
const step = (name: string, millis: number) => Effect.sleep(Duration.millis(millis)).pipe(Effect.withSpan(name))

export const Preflight = Command.make("release/Preflight", {}, () =>
  Effect.all([step("check tests", 320), step("check migrations", 480)], { concurrency: "unbounded" }).pipe(Effect.asVoid))

export const Ship = Command.make("release/Ship", { args: { version: Schema.String } }, () =>
  step("build", 300).pipe(Effect.andThen(step("upload", 260)), Effect.andThen(step("switch traffic", 140))))

export const Message = UiSchema.TaggedEnum({
  ClickedPreflight: {},
  PassedPreflight: { span: Command.SpanContext },
  ClickedShip: {},
  Shipped: { span: Command.SpanContext },
  ClickedReset: {},
  SpanEnded: { row: SpanRow }
})

const KNOWN = new Set(["release/Preflight", "check tests", "check migrations", "release/Ship", "build", "upload", "switch traffic"])
const spanEvents = Subscription.make(
  "spans",
  Stream.callback<SpanRow>(Effect.fnUntraced(function*(queue) {
    const listener = (row: SpanRow) => {
      if (KNOWN.has(row.name)) Queue.offerUnsafe(queue, row)
    }
    yield* Effect.acquireRelease(Effect.sync(() => listeners.add(listener)), () => Effect.sync(() => listeners.delete(listener)))
  })).pipe(Stream.map((row) => Message.SpanEnded({ row })))
)

/** The rows of the newest trace, with each row's depth and its place on a 0–100 axis. */
export const waterfall = (rows: ReadonlyArray<SpanRow>) => {
  const last = rows.at(-1)
  if (last === undefined) return []
  const trace = rows.filter((r) => r.traceId === last.traceId)
  const t0 = Math.min(...trace.map((r) => r.start))
  const t1 = Math.max(...trace.map((r) => r.end))
  const width = Math.max(1, t1 - t0)
  const depth = (row: SpanRow): number => {
    const parent = trace.find((r) => r.spanId === row.parentId)
    return parent === undefined ? 0 : depth(parent) + 1
  }
  return [...trace].sort((a, b) => a.start - b.start || depth(a) - depth(b)).map((row) => ({
    row,
    depth: depth(row),
    left: ((row.start - t0) / width) * 100,
    width: Math.max(0.5, ((row.end - row.start) / width) * 100)
  }))
}

const Phase = Schema.Literals(["idle", "checking", "ready", "shipping", "shipped"])

export const ReleasePanel = Html.component({
  name: "ReleasePanel",
  model: Schema.Struct({
    phase: Phase,
    preflight: Schema.NullOr(Command.SpanContext),
    ship: Schema.NullOr(Command.SpanContext),
    version: Schema.Number,
    rows: Schema.Array(SpanRow)
  }),
  message: Message
}).make({
  init: () => ({ phase: "idle" as const, preflight: null, ship: null, version: 7, rows: [] }),
  subscriptions: () => [spanEvents],
  update: {
    ClickedPreflight: ($) =>
      $.set({ ...$.model, phase: "checking", preflight: null, ship: null }).run(Status.set("Preflight running"))
        .run(Preflight.make().pipe(Command.map((_, span) => Message.PassedPreflight({ span })))),
    // The span is plain data: it waits in the Model while you think. No span or fiber stays open.
    PassedPreflight: ($, { span }) => $.set({ ...$.model, phase: "ready", preflight: span }).run(Status.set("Ready to ship")),
    ClickedShip: ($) =>
      $.set({ ...$.model, phase: "shipping" }).run(Status.set(`Shipping v1.${$.model.version}`)).run(
        Ship.make({ version: `1.${$.model.version}` }).pipe(
          Command.withParentSpan($.model.preflight),
          Command.map((_, span) => Message.Shipped({ span }))
        )
      ),
    Shipped: ($, { span }) =>
      $.set({ ...$.model, phase: "shipped", ship: span, version: $.model.version + 1 }).run(Status.set(`Live: v1.${$.model.version}`)),
    ClickedReset: ($) => $.set({ ...$.model, phase: "idle", preflight: null, ship: null }).run(Status.set("Idle")),
    SpanEnded: ($, { row }) => $.set({ ...$.model, rows: [...$.model.rows, row].slice(-60) })
  },
  head: () => [Head.title("123 One trace across two clicks")],
  view: (h, model) => {
    const bars = waterfall(model.rows)
    const traceId = bars[0]?.row.traceId
    return h.main.class("page").attr("id", "panel").children(
      h.p.class("kicker").children("Effect UI · Command · UiAtom · tracing"),
      h.h1.children("One trace across two clicks"),
      h.p.class("muted").children(
        "Preflight runs checks, then waits for you. Ship continues the same trace: the Model kept Preflight's span context, and Command.withParentSpan hands it to Ship. The status in the header is a shared Atom that a second root reads."
      ),
      h.div.class("row").children(
        h.button.class("primary").disabled(model.phase === "checking" || model.phase === "shipping")
          .on("click", Message.ClickedPreflight()).children("1. Preflight"),
        h.button.class("primary").disabled(model.phase !== "ready").on("click", Message.ClickedShip())
          .children(`2. Ship v1.${model.version}`),
        h.button.on("click", Message.ClickedReset()).children("Reset")
      ),
      h.p.class("muted").attr("role", "status").children(
        model.preflight === null
          ? "No preflight span held."
          : model.ship === null
          ? `Holding span ${model.preflight.spanId} of trace ${model.preflight.traceId.slice(0, 8)}…`
          : `Ship ran in trace ${model.ship.traceId.slice(0, 8)}…, ${model.ship.traceId === model.preflight.traceId ? "the same trace as Preflight" : "a new trace"}.`
      ),
      h.h2.children("Span waterfall, newest trace"),
      bars.length === 0
        ? h.p.class("muted").children("Run Preflight to draw a trace.")
        : h.div.children(
          h.p.class("muted mono").children(`trace ${traceId?.slice(0, 16)}… · ${bars.length} spans`),
          h.ol.class("fall").attr("aria-label", "Spans, by start time").children(
            bars.map(({ depth, left, row, width }) =>
              h.li.key(row.spanId).children(
                h.span.class("label").attr("style", `padding-left:${depth * 16}px`).children(row.name),
                h.span.class("track").children(
                  h.span.class(depth === 0 ? "bar root" : "bar").attr("style", `left:${left}%;width:${width}%`)
                ),
                h.span.class("dur").children(`${Math.round(row.end - row.start)} ms`)
              )
            )
          )
        )
    )
  }
})

/** A second root. It shares no parent with the panel, only the Atom. */
export const StatusBadge = Html.component({
  name: "StatusBadge",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({}),
  reads: { status: Status }
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.header.class("badge").children(
      h.span.class("muted").children("Release status"),
      h.strong.attr("aria-live", "polite").children(h.reads.status)
    )
})
