/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Clock, Context, Duration, Effect, Layer, PubSub, Schema, Stream } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Command, Component, Head, Query, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// Made-up release notes for a made-up product. The "network" is a sleep.
const notes = [
  { version: "3.4.0", title: "Offline drafts", body: "Drafts save on the device and sync when the network returns." },
  { version: "3.3.2", title: "Faster search", body: "Search reads an index built at install, not the whole archive." },
  { version: "3.3.0", title: "Shared folders", body: "A folder can have up to 12 members, each with read or write access." },
  { version: "3.2.1", title: "Export fix", body: "PDF export keeps the page margins of the source document." }
]
const Note = Schema.Struct({ version: Schema.String, title: Schema.String, body: Schema.String })
const Fetch = Schema.Struct({ notes: Schema.Array(Note), where: Schema.Literals(["server", "browser"]), at: Schema.Number })

/** Each fetch the fetcher runs, wherever it runs. The page counts the browser's. */
export class Fetches extends Context.Service<Fetches, PubSub.PubSub<"server" | "browser">>()("releases/Fetches") {
  static readonly layer = Layer.effect(Fetches, PubSub.unbounded<"server" | "browser">())
}

// "Infinity": never stale by age. A prerender hydrates its entries stale
// (its age is unknown), and only a never-stale query skips that refetch.
export class ListReleases extends Query.Service<ListReleases>()("releases/ListReleases", {
  args: { channel: Schema.String },
  success: Fetch,
  staleTime: "Infinity"
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const fetches = yield* Fetches
    return ({ channel }) =>
      Effect.gen(function*() {
        const where = globalThis.document === undefined ? "server" as const : "browser" as const
        yield* PubSub.publish(fetches, where)
        yield* Effect.sleep(Duration.millis(200))
        const at = yield* Clock.currentTimeMillis
        return { notes: channel === "stable" ? notes : [], where, at }
      })
  }))
}

// The only way to a browser fetch: invalidate the entry on purpose.
export class Reload extends Command.Service<Reload>()("releases/Reload", {
  invalidates: () => [ListReleases]
}) {
  static readonly layer = this.toLayer(() => Effect.void)
}

export const Message = UiSchema.TaggedEnum({
  Fetched: { where: Schema.Literals(["server", "browser"]) },
  ClickedReload: {}
})

const fetchEvents = Subscription.make(
  "fetches",
  Stream.unwrap(Effect.map(Fetches, Stream.fromPubSub)).pipe(
    Stream.map((where) => Message.Fetched({ where }))
  )
)

const time = (ms: number) => new Date(ms).toISOString().replace("T", " ").slice(0, 19) + " UTC"

export const ShippedResults = Html.component({
  name: "ShippedResults",
  model: Schema.Struct({ browserFetches: Schema.Number }),
  message: Message,
  queries: {
    releases: { query: ListReleases, args: () => ({ channel: "stable" }) }
  }
}).make({
  // Subscriptions don't run on the server, so the shipped Model says 0.
  init: () => ({ browserFetches: 0 }),
  subscriptions: () => [fetchEvents],
  update: {
    Fetched: ($, { where }) => where === "browser" ? $.evolve({ browserFetches: (n) => n + 1 }) : $,
    ClickedReload: ($) => $.run(Reload.make())
  },
  head: () => [Head.title("081 Shipped query results")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Query · SSR"),
      h.h1.children("Release notes", h.span.class("live-cue").children("Live")),
      h.p.class("muted").children(
        "The build ran the query once and put its result in the page. The browser adopts that result. It does not ask again."
      ),
      h.div.class("stats").attr("aria-label", "Counters").children(
        h.div.class("stat").children(
          h.span.class("num").attr("id", "refetches").children(String(model.browserFetches)),
          h.span.class("muted").children("refetches in this browser")
        ),
        AsyncResult.match(h.queries.releases, {
          onInitial: () => h.p.attr("role", "status").children("Loading…"),
          onFailure: () => h.p.attr("role", "alert").children("The notes did not load."),
          onSuccess: ({ value, waiting }) =>
            h.div.class("stat").children(
              h.span.class("num").children(waiting ? "…" : value.where),
              h.span.class("muted").children(`fetched on, at ${time(value.at)}`)
            )
        })
      ),
      h.div.class("row live-only").children(
        h.button.on("click", Message.ClickedReload()).children("Refetch on purpose")
      ),
      AsyncResult.match(h.queries.releases, {
        onInitial: () => h.p.children(""),
        onFailure: () => h.p.children(""),
        onSuccess: ({ value }) =>
          h.ol.class("notes").attr("aria-label", "Releases, newest first").children(
            value.notes.map((note) =>
              h.li.key(note.version).children(
                h.h2.children(h.span.class("ver").children(note.version), " ", note.title),
                h.p.children(note.body)
              )
            )
          )
      })
    )
}).pipe(Component.provide(Layer.mergeAll(ListReleases.layer, Reload.layer).pipe(Layer.provideMerge(Fetches.layer))))
