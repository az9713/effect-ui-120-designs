/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Clock, Context, Duration, Effect, Layer, Option, PubSub, Schema, Stream } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Command, Component, Head, Query, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A fake catalog. Nothing leaves the page: the "network" is a sleep.
const first = ["Quiet", "Iron", "Paper", "Salt", "Glass", "Northern", "Hidden", "Last", "Silver", "Wild", "Small", "Long"]
const second = ["Harbor", "Garden", "Engine", "River", "Atlas", "Lantern", "Orchard", "Signal", "Archive", "Comet"]
export const books = first.flatMap((a, i) =>
  second.map((b, j) => ({ id: `b${i * second.length + j}`, title: `The ${a} ${b}`, year: 1950 + ((i * 7 + j * 5) % 70) }))
)
const Book = Schema.Struct({ id: Schema.String, title: Schema.String, year: Schema.Number })
const Detail = Schema.Struct({ id: Schema.String, title: Schema.String, year: Schema.Number, pages: Schema.Number, blurb: Schema.String })

export const Offline = Schema.Literal("offline")
// "Simulate offline" is kept in localStorage, so a reload stays offline too.
export const OFFLINE_KEY = "effect-ui-074/offline"
const isOffline = () =>
  globalThis.localStorage?.getItem(OFFLINE_KEY) === "1" || globalThis.navigator?.onLine === false

// Every fake request reports its start and its end here. The query fetcher
// runs inside the cache's span, whose `trigger` attribute says why it ran.
export interface NetEvent {
  readonly id: number
  readonly query: "search" | "detail"
  readonly label: string
  readonly trigger: string
  readonly end: "done" | "cancelled" | "failed" | undefined
  readonly ms: number
}
export class Network extends Context.Service<Network, PubSub.PubSub<NetEvent>>()("search/Network") {
  static readonly layer = Layer.effect(Network, PubSub.unbounded<NetEvent>())
}

let nextId = 0
const fakeRequest = <A>(query: NetEvent["query"], label: string, wait: number, value: () => A) =>
  Effect.gen(function*() {
    const net = yield* Network
    const id = ++nextId
    const trigger = yield* Effect.currentSpan.pipe(
      Effect.map((span) => String(span.attributes.get("trigger") ?? "unknown")),
      Effect.orElseSucceed(() => "unknown")
    )
    const started = yield* Clock.currentTimeMillis
    const report = (end: NetEvent["end"]) =>
      Effect.flatMap(Clock.currentTimeMillis, (now) =>
        PubSub.publish(net, { id, query, label, trigger, end, ms: now - started }))
    yield* report(undefined)
    return yield* Effect.sleep(Duration.millis(wait)).pipe(
      Effect.flatMap(() => isOffline() ? Effect.fail("offline" as const) : Effect.succeed(value())),
      Effect.tap(() => report("done")),
      Effect.tapError(() => report("failed")),
      Effect.onInterrupt(() => report("cancelled"))
    )
  })

export class SearchBooks extends Query.Service<SearchBooks>()("search/SearchBooks", {
  args: { q: Schema.String },
  success: Schema.Array(Book),
  error: Offline,
  staleTime: "20 seconds",
  persist: true
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const net = yield* Network
    return ({ q }) =>
      fakeRequest("search", `"${q}"`, 450 + (q.length * 97) % 400, () =>
        books.filter((book) => book.title.toLowerCase().includes(q.toLowerCase())).slice(0, 8)).pipe(
        Effect.provideService(Network, net)
      )
  }))
}

export class GetBook extends Query.Service<GetBook>()("search/GetBook", {
  args: { id: Schema.String },
  success: Detail,
  error: Offline,
  staleTime: "5 minutes",
  persist: true
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const net = yield* Network
    return ({ id }) => {
      const book = books.find((b) => b.id === id) ?? books[0]!
      return fakeRequest("detail", book.title, 900, () => ({
        ...book,
        pages: 120 + (book.year * 13) % 380,
        blurb: `A sample book from ${book.year}. This text is made up for the demo.`
      })).pipe(Effect.provideService(Network, net))
    }
  }))
}

// Hover or focus on a result warms its detail entry, so the click shows it at once.
export class PrefetchBook extends Command.Service<PrefetchBook>()("search/PrefetchBook", {
  args: { id: Schema.String }
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const fetcher = yield* GetBook
    return ({ id }) => GetBook.prefetch({ id }).pipe(Effect.provideService(GetBook, fetcher))
  }))
}

export const RememberSearch = Command.make("search/RememberSearch", { args: { q: Schema.String } }, ({ q }) =>
  Effect.sync(() => globalThis.localStorage?.setItem("effect-ui-074/q", q)).pipe(Effect.as(Component.noop)))

export const Call = Schema.Struct({
  id: Schema.Number,
  query: Schema.Literals(["search", "detail"]),
  label: Schema.String,
  trigger: Schema.String,
  end: Schema.Literals(["running", "done", "cancelled", "failed"]),
  ms: Schema.Number
})
type Call = typeof Call.Type

export const Message = UiSchema.TaggedEnum({
  Typed: { q: Schema.String },
  Hovered: { id: Schema.String },
  Opened: { id: Schema.String },
  Net: { call: Call },
  ToggledOffline: {}
})

const netEvents = Subscription.make(
  "network",
  Stream.unwrap(Effect.gen(function*() {
    return Stream.fromPubSub(yield* Network)
  })).pipe(
    Stream.map((event) => Message.Net({ call: { ...event, end: event.end ?? "running" } }))
  )
)

// Going back online invalidates both queries, so the watched entries refetch at once.
export class SetOffline extends Command.Service<SetOffline>()("search/SetOffline", {
  args: { on: Schema.Boolean },
  invalidates: ({ on }) => on ? [] : [SearchBooks, GetBook]
}) {
  static readonly layer = this.toLayer(({ on }) =>
    Effect.sync(() => globalThis.localStorage?.setItem(OFFLINE_KEY, on ? "1" : "0"))
  )
}

/** Searches typed that no network call answered: the cache served them. */
export const cacheHits = (searches: number, calls: ReadonlyArray<Call>) =>
  Math.max(0, searches - calls.filter((c) => c.query === "search" && c.trigger === "watch").length)

const time = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
const triggerText: Record<string, string> = {
  watch: "typed",
  visibility: "tab came back",
  connectivity: "back online",
  invalidation: "back online (toggle)",
  prefetch: "hover prefetch",
  get: "get"
}

export const CachedSearch = Html.component({
  name: "CachedSearch",
  props: Schema.Struct({ initial: Schema.String, offline: Schema.Boolean }),
  model: Schema.Struct({
    q: Schema.String,
    searches: Schema.Number,
    open: Schema.NullOr(Schema.String),
    offline: Schema.Boolean,
    calls: Schema.Array(Call)
  }),
  message: Message,
  queries: {
    // No debounce: each keystroke moves the watch to new args, and the cache
    // interrupts the fetch nothing watches any more. That is switch mode.
    results: {
      query: SearchBooks,
      args: ({ model }) => model.q.trim() === "" ? undefined : { q: model.q.trim().toLowerCase() }
    },
    detail: {
      query: GetBook,
      args: ({ model }) => model.open === null ? undefined : { id: model.open }
    }
  }
}).make({
  init: ({ props }) => ({
    q: props.initial,
    searches: props.initial.trim() === "" ? 0 : 1,
    open: null,
    offline: props.offline,
    calls: []
  }),
  subscriptions: () => [netEvents],
  update: {
    Typed: ($, { q }) => {
      const before = $.model.q.trim().toLowerCase()
      const after = q.trim().toLowerCase()
      const searches = after !== "" && after !== before ? $.model.searches + 1 : $.model.searches
      return $.set({ ...$.model, q, searches }).run(RememberSearch.make({ q }))
    },
    Hovered: ($, { id }) => $.run(PrefetchBook.make({ id })),
    Opened: ($, { id }) => $.set({ ...$.model, open: id }),
    Net: ($, { call }) => {
      const known = $.model.calls.some((c) => c.id === call.id)
      const calls = known ? $.model.calls.map((c) => c.id === call.id ? call : c) : [...$.model.calls, call]
      return $.set({ ...$.model, calls })
    },
    ToggledOffline: ($) => $.set({ ...$.model, offline: !$.model.offline }).run(SetOffline.make({ on: !$.model.offline }))
  },
  head: () => [Head.title("Cached live search")],
  view: (h, model) => {
    const searchCalls = model.calls.filter((c) => c.query === "search")
    const cancelled = searchCalls.filter((c) => c.end === "cancelled").length
    const stat = (label: string, value: number) =>
      h.div.class("stat").children(h.span.class("num").children(String(value)), h.span.class("muted").children(label))
    const saved = (value: ReadonlyArray<typeof Book.Type>, note: string) =>
      h.div.children(
        h.p.class("note").attr("role", "status").children(note),
        value.length === 0
          ? h.p.children("No titles match.")
          : h.ul.class("results").attr("aria-label", "Results").children(
            value.map((book) =>
              h.li.key(book.id).children(
                h.button.class(model.open === book.id ? "row open" : "row")
                  .attr("aria-pressed", model.open === book.id ? "true" : "false")
                  .on("pointerenter", Message.Hovered({ id: book.id }))
                  .on("focus", Message.Hovered({ id: book.id }))
                  .on("click", Message.Opened({ id: book.id }))
                  .children(h.span.children(book.title), h.span.class("muted").children(String(book.year)))
              )
            )
          )
      )
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Query"),
      h.h1.children("Cached live search"),
      h.p.class("muted").children(
        "Type to search 120 sample titles. Nothing leaves the page: each request is a timed sleep. Each keystroke interrupts the request before it. A search you typed before comes from the cache with no request. Results are saved, so a reload while offline still shows them."
      ),
      h.div.class("stats").attr("aria-label", "Counters").children(
        stat("searches typed", model.searches),
        stat("network calls", model.calls.length),
        stat("cancelled by a keystroke", cancelled),
        stat("served from cache", cacheHits(model.searches, model.calls))
      ),
      h.div.class("bar").children(
        h.label.attr("for", "q").class("sr").children("Search titles"),
        h.input.attrs({ id: "q", type: "search", placeholder: "Search titles, e.g. river", autocomplete: "off" })
          .value(model.q)
          .on("input", ({ value }) => Message.Typed({ q: value })),
        h.button.attr("aria-pressed", model.offline ? "true" : "false").on("click", Message.ToggledOffline()).children(
          model.offline ? "Offline (simulated)" : "Simulate offline"
        )
      ),
      h.div.class("split").children(
        h.section.attr("aria-label", "Search results").children(
          model.q.trim() === ""
            ? h.p.class("muted").children("Type a word to start.")
            : AsyncResult.match(h.queries.results, {
              onInitial: () => h.p.attr("role", "status").children("Searching…"),
              onFailure: (failure) =>
                Option.match(failure.previousSuccess, {
                  onNone: () => h.p.attr("role", "alert").children("Offline, and nothing is saved for this search."),
                  onSome: (last) => saved(last.value, `Offline. Showing saved results from ${time(last.timestamp)}.`)
                }),
              onSuccess: ({ value, waiting, timestamp }) =>
                saved(value, waiting ? "Searching… (showing the last results)" : `${value.length} shown · fetched ${time(timestamp)}`)
            })
        ),
        h.section.class("detail").attr("aria-label", "Book detail").children(
          model.open === null
            ? h.p.class("muted").children("Hover a title to prefetch it. Click to open it.")
            : AsyncResult.match(h.queries.detail, {
              onInitial: () => h.p.attr("role", "status").children("Loading the book…"),
              onFailure: () => h.p.attr("role", "alert").children("Offline. This book is not saved."),
              onSuccess: ({ value }) =>
                h.div.children(
                  h.h2.children(value.title),
                  h.p.class("muted").children(`${value.year} · ${value.pages} pages`),
                  h.p.children(value.blurb)
                )
            })
        )
      ),
      h.h2.children("Network log"),
      h.ol.class("log").attr("aria-label", "Network log, newest first").children(
        [...model.calls].reverse().slice(0, 10).map((call) =>
          h.li.key(String(call.id)).children(
            h.span.children(`#${call.id} ${call.query} ${call.label}`),
            h.span.class("muted").children(triggerText[call.trigger] ?? call.trigger),
            h.span.class(call.end).children(
              call.end === "running" ? "running" : call.end === "cancelled" ? `cancelled at ${call.ms} ms` : `${call.end} in ${call.ms} ms`
            )
          )
        )
      )
    )
  }
}).pipe(
  Component.provide(
    Layer.mergeAll(SearchBooks.layer, SetOffline.layer, PrefetchBook.layer.pipe(Layer.provideMerge(GetBook.layer))).pipe(
      Layer.provideMerge(Network.layer)
    )
  )
)
