/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * Range selection uses RangeCalendar, which is built on Calendar.
 * The kit keeps unavailable days focusable (aria-disabled) and does not
 * skip them; days outside min and max are disabled and clamped.
 */
import { DateTime, Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)
const iso = (date: DateTime.Utc) => DateTime.formatIsoDateUtc(date)
const blocked = new Set(["2026-06-04", "2026-06-11", "2026-06-18", "2026-07-02", "2026-07-16", "2026-08-06"])
const min = day("2026-06-01")
const max = day("2026-08-31")
const today = day("2026-06-15")

const Stay = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const Message = UiSchema.TaggedEnum({
  PickedStay: Stay.fields,
  RequestedMonth: { month: Schema.DateTimeUtc }
})

const nightsOf = (start: DateTime.Utc, end: DateTime.Utc) =>
  Math.round((end.epochMilliseconds - start.epochMilliseconds) / 86_400_000)

const spansBlocked = (start: DateTime.Utc, end: DateTime.Utc) => {
  const nights = nightsOf(start, end)
  for (let i = 0; i < nights; i++) {
    const iso = new Date(start.epochMilliseconds + i * 86_400_000).toISOString().slice(0, 10)
    if (blocked.has(iso)) return true
  }
  return false
}

export const HotelCalendar = Html.component({
  name: "HotelCalendar",
  model: Schema.Struct({
    stay: Schema.NullOr(Stay),
    month: Schema.DateTimeUtc
  }),
  message: Message
}).make({
  init: () => ({ stay: null, month: day("2026-06-01") }),
  update: {
    PickedStay: ($, stay) =>
      spansBlocked(stay.start, stay.end) ? $.model : $.evolve({ stay: { start: stay.start, end: stay.end } }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  head: () => [Head.title("Sample Inn")],
  view: (h, model) => {
    const nights = model.stay === null ? 0 : nightsOf(model.stay.start, model.stay.end)
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · RangeCalendar"),
      h.h1.children("Sample Inn"),
      h.p.class("muted").children("Book between 1 Jun 2026 and 31 Aug 2026. Struck days are unavailable. Arrow keys move a day, Page Up and Page Down move a month."),
      h.p.class("summary").attr("role", "status").children(
        model.stay === null
          ? "Choose a check-in day, then a check-out day."
          : `${nights} night${nights === 1 ? "" : "s"} · ${iso(model.stay.start)} to ${iso(model.stay.end)}`
      ),
      RangeCalendar(h, {
        props: {
          value: model.stay,
          month: model.month,
          today,
          min,
          max,
          locale: "en-US"
        },
        onEmit: {
          Picked: ({ start, end }) => Message.PickedStay({ start, end }),
          RequestedMonth: ({ month }) => Message.RequestedMonth({ month })
        },
        view: (calendar) => {
          const [month] = calendar.months
          return calendar.root(h.div).children(
            h.div.class("nav").children(
              calendar.previous(h.button.attr("aria-label", "Previous month")).children("Prev"),
              month.heading(h.h2).children(month.title),
              calendar.next(h.button.attr("aria-label", "Next month")).children("Next")
            ),
            month.grid(h.table.class("grid")).children(
              h.thead.children(
                h.tr.children(
                  calendar.weekdays.map((name, index) =>
                    calendar.weekday({ element: h.th, index }).key(name.long).children(name.short)
                  )
                )
              ),
              h.tbody.children(
                month.weeks.map((week, row) =>
                  h.tr.key(String(row)).children(
                    week.map((date) =>
                      month.cell({ element: h.td, date }).children(
                        month.day({
                          element: h.button.class("day"),
                          date,
                          unavailable: blocked.has(iso(date))
                        }).children(String(DateTime.getPartUtc(date, "day")))
                      )
                    )
                  )
                )
              )
            )
          )
        }
      })
    )
  }
})

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(HotelCalendar, {}, root)).pipe(Effect.runFork)
