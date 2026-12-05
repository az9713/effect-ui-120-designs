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
  RequestedMonth: { month: Schema.DateTimeUtc },
  Cleared: {}
})

const nightsOf = (start: DateTime.Utc, end: DateTime.Utc) =>
  Math.round((end.epochMilliseconds - start.epochMilliseconds) / DAY)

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

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const human = (date: DateTime.Utc) => {
  const utc = new Date(date.epochMilliseconds)
  return `${weekdays[utc.getUTCDay()]} ${utc.getUTCDate()} ${months[utc.getUTCMonth()]}`
}
const shortDate = (value: string) => {
  const utc = new Date(parse(value))
  return `${utc.getUTCDate()} ${months[utc.getUTCMonth()]}`
}
const blockedNightIn = (start: DateTime.Utc, end: DateTime.Utc) => {
  const nights = nightsOf(start, end)
  for (let i = 0; i < nights; i++) {
    const night = stamp(start.epochMilliseconds + i * DAY)
    if (blocked.has(night)) return night
  }
  return null
}

let logical: string | null = null
let syncing = false
let navTimer: ReturnType<typeof setTimeout> | undefined
const dayButton = (iso: string) => {
  const button = document.querySelector(`button.day[data-iso="${iso}"]:not([data-outside-month])`)
  return button instanceof HTMLButtonElement && !button.disabled ? button : null
}
const moveDom = (hops = 0) => {
  const goal = logical
  if (goal === null) {
    syncing = false
    return
  }
  const button = dayButton(goal)
  if (button) {
    if (logical !== goal) {
      moveDom(0)
      return
    }
    button.focus()
    if (logical !== goal) {
      moveDom(0)
      return
    }
    syncing = false
    return
  }
  if (hops > 12) {
    syncing = false
    return
  }
  const shown = document.querySelector("button.day[data-iso]:not([data-outside-month])")?.getAttribute("data-iso") ?? ""
  const label = goal.slice(0, 7) > shown.slice(0, 7) ? "Next month" : "Previous month"
  const nav = document.querySelector(`[aria-label="${label}"]`)
  if (!(nav instanceof HTMLButtonElement) || nav.disabled) {
    syncing = false
    return
  }
  nav.click()
  navTimer = setTimeout(() => moveDom(hops + 1), 0)
}
const scheduleMove = () => {
  if (syncing) return
  syncing = true
  clearTimeout(navTimer)
  navTimer = setTimeout(() => moveDom(0), 0)
}

const gridKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"])

if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", (event) => {
    if (syncing) return
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const day = target.closest("button.day")
    logical = day instanceof HTMLElement ? day.getAttribute("data-iso") : null
  }, true)
  document.addEventListener("focusin", (event) => {
    if (syncing) return
    const target = event.target
    if (target instanceof HTMLElement && target.matches("button.day")) logical = target.getAttribute("data-iso")
  }, true)
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !gridKeys.has(event.key)) return
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches("button.day")) return
    const fromDom = target.getAttribute("data-iso")
    const from = logical ?? fromDom
    if (from === null) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    logical = nextAvailable(from, event.key, event.shiftKey)
    scheduleMove()
  }, true)
  document.addEventListener("click", (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement) || target.id !== "clear-dates") return
    const day = document.querySelector("button.day")
    if (day instanceof HTMLElement) {
      day.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    }
  })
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
      const night = blockedNightIn(stay.start, stay.end)
      const notice = nightsOf(stay.start, stay.end) <= 0
        ? "Check-out must be after check-in."
        : night !== null
          ? `That stay includes an unavailable night (${shortDate(night)}).`
          : ""
      return notice === ""
        ? $.evolve({ stay: { start: stay.start, end: stay.end }, notice: "" })
        : $.evolve({ notice })
    },
    RequestedMonth: ($, { month }) => $.evolve({ month }),
    Cleared: ($) => $.evolve({ stay: null, notice: "" })
  },
  head: () => [Head.title("Sample Inn")],
  view: (h, model) => {
    const nights = model.stay === null ? 0 : nightsOf(model.stay.start, model.stay.end)
    const kept = model.stay === null
      ? "Choose a check-in day, then a check-out day."
      : `${nights} night${nights === 1 ? "" : "s"} · ${human(model.stay.start)} – ${human(model.stay.end)}`
    return h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · RangeCalendar"),
      h.h1.children("Sample Inn"),
      h.p.class("muted").children("Book between 1 Jun 2026 and 31 Aug 2026. Struck days are unavailable and skipped by the arrow keys."),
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
          const anchor = calendar.anchor
          const blockedCheckIn = anchor !== null && blocked.has(iso(anchor))
          const summary = anchor === null
            ? kept
            : blockedCheckIn
              ? `${human(anchor)} is an unavailable night. Choose another check-in.`
              : `Check-in ${human(anchor)}. Now choose check-out.`
          const error = anchor === null ? model.notice : ""
          return calendar.root(h.div).children(
            h.div.class("status-slot").children(
              h.p.class(blockedCheckIn ? "error" : "summary").attr("role", "status").attr("aria-live", "polite").children(summary),
              error === "" ? null : h.p.class("error").attr("role", "alert").children(error)
            ),
            h.div.class("nav").children(
              calendar.previous(h.button.attr("aria-label", "Previous month")).children("Previous month"),
              month.heading(h.h2).children(month.title),
              calendar.next(h.button.attr("aria-label", "Next month")).children("Next month")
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
                        }).children(String(DateTime.getPartUtc(date, "day")))
                      )
                    })
                  )
                )
              )
            )
          )
        }
      }),
      h.button.attr("type", "button").attr("id", "clear-dates").on("click", Message.Cleared()).children("Clear dates")
    )
  }
})

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(HotelCalendar, {}, root)).pipe(Effect.runFork)
