/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Duration, Effect, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Command, Component, Head, Query, Route, Router, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A made-up catalog of 120 titles. The "network" is a sleep.
const first = ["Quiet", "Iron", "Paper", "Salt", "Glass", "Northern", "Hidden", "Last", "Silver", "Wild", "Small", "Long"]
const second = ["Harbor", "Garden", "Engine", "River", "Atlas", "Lantern", "Orchard", "Signal", "Archive", "Comet"]
export const books = first.flatMap((a, i) =>
  second.map((b, j) => ({ id: `b${i * second.length + j}`, title: `The ${a} ${b}`, year: 1950 + ((i * 7 + j * 5) % 70) }))
)
export const PAGE_SIZE = 6

const Sort = Schema.Literals(["title", "year"])
const defaulted = <S extends Schema.Top>(schema: S, value: S["Type"]) =>
  schema.pipe(Schema.withDecodingDefaultKey(Effect.succeed(value)))

// Text, order and page live only in the URL. Defaults stay out of it.
export const AppRoute = Route.union({
  Search: Route.make("/", {
    search: {
      q: defaulted(Schema.String, ""),
      sort: defaulted(Sort, "title"),
      page: defaulted(Schema.Int.check(Schema.isGreaterThanOrEqualTo(1)), 1)
    }
  }),
  NotFound: Route.make("/*")
})
type AppRoute = typeof AppRoute.Type
type SearchRoute = Extract<AppRoute, { _tag: "Search" }>

const Book = Schema.Struct({ id: Schema.String, title: Schema.String, year: Schema.Number })
const Hits = Schema.Struct({ items: Schema.Array(Book), total: Schema.Number })

/** The pure search the fake server runs. */
export const search = (q: string, sort: "title" | "year", page: number) => {
  const hits = books
    .filter((b) => b.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => sort === "year" ? a.year - b.year || a.title.localeCompare(b.title) : a.title.localeCompare(b.title))
  return { items: hits.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: hits.length }
}

export class SearchBooks extends Query.Service<SearchBooks>()("url-search/SearchBooks", {
  args: { q: Schema.String, sort: Sort, page: Schema.Number },
  success: Hits,
  staleTime: "1 minute"
}) {
  static readonly layer = this.toLayer(({ page, q, sort }) =>
    Effect.sleep(Duration.millis(250)).pipe(Effect.as(search(q, sort, page)))
  )
}

export const Message = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  Typed: { q: Schema.String },
  Sorted: { sort: Sort },
  Paged: { page: Schema.Number }
})

// Typing replaces the history entry; order and page push one, so Back undoes them.
const patch = (route: SearchRoute, fields: Router.SearchPatch<SearchRoute>, history: "push" | "replace") =>
  Router.patchSearch(AppRoute, route, fields, { history }).pipe(Command.asNoop)

export const UrlSearch = Html.component({
  name: "UrlSearch",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: Message,
  queries: {
    hits: {
      query: SearchBooks,
      args: ({ model }) => model.route._tag === "Search" ? model.route.search : undefined,
      debounce: "200 millis"
    }
  }
}).make({
  init: ({ props }) => ({ route: props.route }),
  subscriptions: ({ model }) => [Router.subscription(AppRoute, model.route, (route) => Message.ChangedRoute({ route }))],
  update: {
    ChangedRoute: ($, { route }) => $.set({ route }),
    Typed: ($, { q }) =>
      $.model.route._tag === "Search" ? $.run(patch($.model.route, { q: q === "" ? undefined : q, page: undefined }, "replace")) : $,
    Sorted: ($, { sort }) => $.model.route._tag === "Search" ? $.run(patch($.model.route, { sort, page: undefined }, "push")) : $,
    Paged: ($, { page }) => $.model.route._tag === "Search" ? $.run(patch($.model.route, { page }, "push")) : $
  },
  head: ({ model }) => [
    Head.title(model.route._tag === "Search" && model.route.search.q !== "" ? `“${model.route.search.q}” · 068 Search` : "068 Search with URL state")
  ],
  view: (h, model) => {
    const route = model.route
    if (route._tag === "NotFound") {
      return h.main.class("page").children(h.h1.children("No such page"), h.a.attr("href", "#/").children("Back to search"))
    }
    const { page, q, sort } = route.search
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Router · Query"),
      h.h1.children("Search with URL state"),
      h.p.class("muted").children(
        "The text, the order and the page live in the URL, not in a Model. Reload, copy the link or press Back: the search comes back as it was."
      ),
      h.p.class("url").children(h.span.class("muted").children("URL "), h.code.children(AppRoute.print(route))),
      h.div.class("bar").children(
        h.label.attr("for", "q").class("sr").children("Search titles"),
        h.input.attrs({ id: "q", type: "search", placeholder: "Search titles, e.g. river", autocomplete: "off" })
          .value(q)
          .on("input", ({ value }) => Message.Typed({ q: value })),
        h.div.class("seg").attr("role", "group").attr("aria-label", "Order").children(
          (["title", "year"] as const).map((s) =>
            h.button.key(s).attr("aria-pressed", sort === s ? "true" : "false").on("click", Message.Sorted({ sort: s }))
              .children(s === "title" ? "A–Z" : "Oldest")
          )
        )
      ),
      AsyncResult.match(h.queries.hits, {
        onInitial: () => h.p.attr("role", "status").children("Searching…"),
        onFailure: () => h.p.attr("role", "alert").children("The search failed."),
        onSuccess: ({ value, waiting }) => {
          const pages = Math.max(1, Math.ceil(value.total / PAGE_SIZE))
          return h.section.attr("aria-label", "Results").children(
            h.p.class("note").attr("role", "status").children(
              waiting ? "Searching… (showing the last results)" : `${value.total} titles · page ${page} of ${pages}`
            ),
            value.items.length === 0
              ? h.p.children("No titles match.")
              : h.ol.class("results").attr("start", String((page - 1) * PAGE_SIZE + 1)).children(
                value.items.map((b) =>
                  h.li.key(b.id).children(h.span.children(b.title), h.span.class("muted").children(String(b.year)))
                )
              ),
            h.nav.class("pager").attr("aria-label", "Pages").children(
              h.button.disabled(page <= 1).on("click", Message.Paged({ page: page - 1 })).children("Previous"),
              h.button.disabled(page >= pages).on("click", Message.Paged({ page: page + 1 })).children("Next")
            )
          )
        }
      })
    )
  }
}).pipe(Component.provide(SearchBooks.layer))
