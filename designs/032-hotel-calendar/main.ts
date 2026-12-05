/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * Range selection uses RangeCalendar, which is built on Calendar.
 * The kit leaves unavailable days focusable, so this page intercepts
 * arrows, Home, End, and Page Up/Down and moves to the next free day.
 */
import { DateTime, Effect, Layer, Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)
const iso = (date: DateTime.Utc) => DateTime.formatIsoDateUtc(date)
const blocked = new Set(["2026-06-04", "2026-06-11", "2026-06-18", "2026-07-02", "2026-07-16", "2026-08-06"])
const minIso = "2026-06-01"
const maxIso = "2026-08-31"
const min = day(minIso)
const max = day(maxIso)
const today = day("2026-06-15")
const DAY = 86_400_000

const Stay = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const Message = UiSchema.TaggedEnum({
  PickedStay: Stay.fields,
  RequestedMonth: { month: Schema.DateTimeUtc }
})

const nightsOf = (start: DateTime.Utc, end: DateTime.Utc) =>
  Math.round((end.epochMilliseconds - start.epochMilliseconds) / DAY)

const spansBlocked = (start: DateTime.Utc, end: DateTime.Utc) => {
  const nights = nightsOf(start, end)
  for (let i = 0; i < nights; i++) {
    const night = new Date(start.epochMilliseconds + i * DAY).toISOString().slice(0, 10)
    if (blocked.has(night)) return true
  }
  return false
}

const stamp = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const parse = (value: string) => Date.parse(`${value}T00:00:00Z`)
const inRange = (value: string) => value >= minIso && value <= maxIso
const free = (value: string) => inRange(value) && !blocked.has(value)

const addMonths = (value: string, months: number) => {
  const [year, month, date] = value.split("-").map(Number)
  const base = new Date(Date.UTC(year, month - 1 + months, 1))
  const last = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0)).getUTCDate()
  return stamp(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), Math.min(date, last)))
}

const walk = (from: string, dir: 1 | -1) => {
  let ms = parse(from) + dir * DAY
  const limit = dir === 1 ? parse(maxIso) : parse(minIso)
  while (dir === 1 ? ms <= limit : ms >= limit) {
    const next = stamp(ms)
    if (free(next)) return next
    ms += dir * DAY
  }
  return null
}

const landing = (from: string, key: string, shift: boolean) => {
  if (key === "Home" || key === "End") {
    const weekday = new Date(parse(from)).getUTCDay()
    return stamp(parse(from) + (key === "End" ? 6 - weekday : -weekday) * DAY)
  }
  if (key === "ArrowLeft") return stamp(parse(from) - DAY)
  if (key === "ArrowRight") return stamp(parse(from) + DAY)
  if (key === "ArrowUp") return stamp(parse(from) - 7 * DAY)
  if (key === "ArrowDown") return stamp(parse(from) + 7 * DAY)
  return addMonths(from, (key === "PageUp" ? -1 : 1) * (shift ? 12 : 1))
}

const nextAvailable = (from: string, key: string, shift: boolean) => {
  const landed = landing(from, key, shift)
  const earlier = key === "ArrowLeft" || key === "ArrowUp" || key === "Home" || key === "PageUp"
  const dir: 1 | -1 = earlier ? -1 : 1
  if (free(landed)) return landed
  if (!inRange(landed)) {
    const edge = dir === 1 ? maxIso : minIso
    return (free(edge) ? edge : walk(edge, dir === 1 ? -1 : 1)) ?? from
  }
  return walk(landed, dir) ?? from
}

let focusTicket = 0
let chasing = false
let pending = false
let logical: string | null = null
let origin: string | null = null
let navTimer: ReturnType<typeof setTimeout> | undefined
const stopChase = () => {
  focusTicket++
  pending = false
  logical = null
  origin = null
  clearTimeout(navTimer)
}
const focusIso = (target: string, hops = 0, ticket = hops === 0 ? ++focusTicket : focusTicket) => {
  if (ticket !== focusTicket) return
  const button = document.querySelector(`button.day[data-iso="${target}"]:not([data-outside-month])`)
  if (button instanceof HTMLButtonElement && !button.disabled) {
    button.focus()
    pending = false
    origin = target
    return
  }
  if (hops > 8) {
    pending = false
    return
  }
  const shown = document.querySelector("button.day[data-iso]:not([data-outside-month])")?.getAttribute("data-iso") ?? ""
  const label = target.slice(0, 7) > shown.slice(0, 7) ? "Next month" : "Previous month"
  const nav = document.querySelector(`[aria-label="${label}"]`)
  if (!(nav instanceof HTMLButtonElement) || nav.disabled) {
    pending = false
    return
  }
  chasing = true
  nav.click()
  chasing = false
  setTimeout(() => focusIso(target, hops + 1, ticket), 40)
}
const scheduleFocus = (iso: string) => {
  logical = iso
  const button = document.querySelector(`button.day[data-iso="${iso}"]:not([data-outside-month])`)
  if (button instanceof HTMLButtonElement && !button.disabled) {
    clearTimeout(navTimer)
    focusTicket++
    pending = false
    origin = iso
    button.focus()
    return
  }
  pending = true
  const ticket = ++focusTicket
  clearTimeout(navTimer)
  navTimer = setTimeout(() => focusIso(iso, 0, ticket), 0)
}

const gridKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"])

if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", () => { if (!chasing) stopChase() }, true)
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !gridKeys.has(event.key)) return
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches("button.day")) return
    const fromDom = target.getAttribute("data-iso")
    if (fromDom === null) return
    const burst = pending && logical !== null && fromDom === origin
    const from = burst && logical !== null ? logical : fromDom
    if (!burst) origin = fromDom
    event.preventDefault()
    event.stopImmediatePropagation()
    scheduleFocus(nextAvailable(from, event.key, event.shiftKey))
  }, true)
}

export const HotelCalendar = Html.component({
  name: "HotelCalendar",
  model: Schema.Struct({
    stay: Schema.NullOr(Stay),
    month: Schema.DateTimeUtc,
    notice: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ stay: null, month: day("2026-06-01"), notice: "" }),
  update: {
    PickedStay: ($, stay) => {
      const notice = nightsOf(stay.start, stay.end) <= 0
        ? "Check-out must be after check-in."
        : spansBlocked(stay.start, stay.end)
          ? "That stay includes an unavailable night."
          : ""
      return notice === ""
        ? $.evolve({ stay: { start: stay.start, end: stay.end }, notice: "" })
        : $.evolve({ notice })
    },
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  head: () => [Head.title("Sample Inn")],
  view: (h, model) => {
    const nights = model.stay === null ? 0 : nightsOf(model.stay.start, model.stay.end)
    const summary = model.notice !== ""
      ? model.notice
      : model.stay === null
        ? "Choose a check-in day, then a check-out day."
        : `${nights} night${nights === 1 ? "" : "s"} · ${iso(model.stay.start)} to ${iso(model.stay.end)}`
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · RangeCalendar"),
      h.h1.children("Sample Inn"),
      h.p.class("muted").children("Book between 1 Jun 2026 and 31 Aug 2026. Struck days are unavailable and skipped by the arrow keys."),
      h.p.class("summary").attr("role", "status").attr("aria-live", "polite").children(summary),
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
                    week.map((date) => {
                      const blockedNight = blocked.has(iso(date))
                      const button = h.button.class("day").attr("data-iso", iso(date))
                      return month.cell({ element: h.td, date }).children(
                        month.day({
                          element: blockedNight ? button.attr("data-blocked", "").attr("aria-description", "Unavailable night") : button,
                          date
                        }).children(
                          String(DateTime.getPartUtc(date, "day")),
                          blockedNight ? h.span.class("sr").children(", unavailable night") : ""
                        )
                      )
                    })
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
