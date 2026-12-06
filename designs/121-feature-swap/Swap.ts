/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Context, Effect, Layer, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Component, Feature, Head, Query, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// ── The service the card needs, and two Layers for it ───────────────────────

const Day = Schema.Struct({ day: Schema.String, high: Schema.Number, low: Schema.Number, sky: Schema.String })
const Forecast = Schema.Struct({ city: Schema.String, days: Schema.Array(Day), source: Schema.String, build: Schema.Number })
type Forecast = typeof Forecast.Type

export class WeatherApi extends Context.Service<WeatherApi, {
  readonly forecast: (city: string) => Effect.Effect<Forecast>
}>()("swap/WeatherApi") {}

// Counts Layer builds across the page, so each swap shows a new build number.
let builds = 0
const days = ["Mon", "Tue", "Wed"]
const skies = ["Sun", "Cloud", "Rain", "Wind"]

/** A stand-in for an HTTP client: the Layer takes 600 ms to build, each call 700 ms. */
export const slowLayer = Layer.effect(
  WeatherApi,
  Effect.gen(function*() {
    const build = ++builds
    yield* Effect.sleep("600 millis")
    return WeatherApi.of({
      forecast: (city) =>
        Effect.sleep("700 millis").pipe(Effect.as({
          city,
          source: "Slow server Layer (simulated network)",
          build,
          days: days.map((day, i) => {
            const seed = [...city].reduce((n, c) => n + c.charCodeAt(0), 0) + i * 7
            return { day, high: 12 + (seed % 15), low: 4 + (seed % 9), sky: skies[seed % skies.length]! }
          })
        }))
    })
  })
)

/** The fake a test would use: built at once, answers at once, fixed values. */
export const fakeLayer = Layer.sync(WeatherApi, () => {
  const build = ++builds
  return WeatherApi.of({
    forecast: (city) =>
      Effect.succeed({
        city,
        source: "In-memory fake Layer",
        build,
        days: days.map((day) => ({ day, high: 20, low: 10, sky: "Fixture" }))
      })
  })
})

class GetForecast extends Query.Service<GetForecast>()("swap/GetForecast", {
  args: { city: Schema.String },
  success: Forecast,
  staleTime: "1 minute"
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const api = yield* WeatherApi
    return ({ city }) => api.forecast(city)
  }))
}

// ── The feature: a contract, and one implementation ─────────────────────────

export class WeatherFeature extends Feature.Service<WeatherFeature>()("Weather", {
  props: Schema.Struct({ city: Schema.String })
}) {}

const CardMessage = UiSchema.TaggedEnum({ ToggledUnit: {} })

export const WeatherCard = Html.component({
  name: "WeatherCard",
  props: WeatherFeature.props,
  model: Schema.Struct({ fahrenheit: Schema.Boolean }),
  message: CardMessage,
  queries: { forecast: { query: GetForecast, args: ({ props }) => ({ city: props.city }) } }
}).make({
  init: () => ({ fahrenheit: false }),
  update: { ToggledUnit: ($) => $.evolve({ fahrenheit: (f) => !f }) },
  view: (h, model) => {
    const t = (c: number) => model.fahrenheit ? `${Math.round(c * 9 / 5 + 32)}°F` : `${c}°C`
    return h.section.class("card").attr("aria-labelledby", "card-h").children(
      h.h2.attr("id", "card-h").children(`Forecast for ${h.props.city}`),
      AsyncResult.match(h.queries.forecast, {
        onInitial: () => h.p.attr("role", "status").children("Loading the forecast…"),
        onFailure: () => h.p.attr("role", "alert").children("The forecast failed."),
        onSuccess: ({ value, waiting }) =>
          h.div.attr("aria-busy", waiting ? "true" : "false").children(
            h.p.class("source").children(`Served by: ${value.source}, build #${value.build}`),
            h.ul.class("days").children(
              value.days.map((d) =>
                h.li.key(d.day).children(
                  h.span.class("day").children(d.day),
                  h.span.children(d.sky),
                  h.span.children(`${t(d.high)} / ${t(d.low)}`)
                )
              )
            )
          )
      }),
      h.button.attr("aria-pressed", model.fahrenheit ? "true" : "false").on("click", CardMessage.ToggledUnit()).children(
        "Show °F"
      ),
      h.p.class("muted").children("The °F switch is this card's Model. A swap remounts the card, so it resets.")
    )
  }
})

// ── The shell: picks a Layer by a Model field ───────────────────────────────

export const Backend = Schema.Literals(["slow", "fake"])
export const ShellMessage = UiSchema.TaggedEnum({ Picked: { backend: Backend }, PickedCity: { city: Schema.String } })

export const SwapShellNoDeps = Html.component({
  name: "SwapShell",
  model: Schema.Struct({ backend: Backend, city: Schema.String, swaps: Schema.Number }),
  message: ShellMessage
}).make({
  init: () => ({ backend: "slow" as const, city: "Lisbon", swaps: 0 }),
  update: {
    Picked: ($, { backend }) =>
      backend === $.model.backend ? $.model : $.evolve({ backend: () => backend, swaps: (n) => n + 1 }),
    PickedCity: ($, { city }) => $.evolve({ city: () => city })
  },
  head: () => [Head.title("Feature swap")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Services"),
      h.h1.children("Feature swap"),
      h.p.class("muted").children(
        "One card, one view. The toggle swaps the Layer under it: a slow server stand-in, or the in-memory fake a test uses. The card's code does not change. Watch the build number and the source line."
      ),
      h.div.class("controls").children(
        h.fieldset.children(
          h.legend.children("WeatherApi Layer"),
          h.div.class("seg").children(
            (["slow", "fake"] as const).map((b) =>
              h.button.key(b).attr("aria-pressed", model.backend === b ? "true" : "false")
                .on("click", ShellMessage.Picked({ backend: b }))
                .children(b === "slow" ? "Slow server" : "In-memory fake")
            )
          )
        ),
        h.fieldset.children(
          h.legend.children("City (a prop of the feature)"),
          h.div.class("seg").children(
            ["Lisbon", "Oslo", "Nairobi"].map((c) =>
              h.button.key(c).attr("aria-pressed", model.city === c ? "true" : "false")
                .on("click", ShellMessage.PickedCity({ city: c }))
                .children(c)
            )
          )
        )
      ),
      h.p.attr("role", "status").children(`Swaps: ${model.swaps}. Layer in use: ${model.backend === "slow" ? "slow server" : "in-memory fake"}.`),
      // The parent requires only `WeatherFeature`. The path is `Weather[card]` for both Layers.
      WeatherFeature.render(h, {
        key: "card",
        props: { city: model.city },
        fallback: (result) =>
          h.section.class("card").attr("role", "status").children(
            AsyncResult.isInitial(result) ? "Building the Layer…" : "The Layer failed to build."
          )
      })
    )
})

// A keyed provide: a new key builds the selected Layer and remounts the card.
// The feature closes its requirements where its Layer is built, so the fresh
// `Query.layer()` goes in there: each selection gets an empty cache, and no
// data from the other Layer shows.
export const layerFor = (backend: typeof Backend.Type) =>
  WeatherFeature.toLayer(WeatherCard).pipe(
    Layer.provide(Layer.merge(GetForecast.layer, Query.layer())),
    Layer.provide(backend === "slow" ? slowLayer : fakeLayer)
  )

export const SwapShell = Component.provide(SwapShellNoDeps, {
  key: (_, model) => model.backend,
  layer: layerFor
})
