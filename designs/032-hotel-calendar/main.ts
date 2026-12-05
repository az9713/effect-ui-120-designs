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
  Cleared: {},
  RejectedDay: { iso: Schema.String }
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

let pendingBlocked = ""
let logical: string | null = null
let syncing = false
let dirty = false
let ownedUntil = 0
let navTimer: ReturnType<typeof setTimeout> | undefined
const dayButton = (iso: string) => {
  const button = document.querySelector(`button.day[data-iso="${iso}"]:not([data-outside-month])`)
  return button instanceof HTMLButtonElement && !button.disabled ? button : null
}
const moveDom = (hops = 0) => {
  dirty = false
  const goal = logical
  if (goal === null) {
    syncing = false
    return
  }
  const button = dayButton(goal)
  if (button) {
    if (document.activeElement !== button) button.focus()
    if (dirty || logical !== goal) {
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
  const label = goal.slice(0, 7) > shown.slice(0, 7) ? "Next" : "Prev"
  const nav = document.querySelector(`[aria-label="${label}"]`)
  if (!(nav instanceof HTMLButtonElement) || nav.disabled) {
    syncing = false
    return
  }
  nav.click()
  navTimer = setTimeout(() => moveDom(hops + 1), 0)
}
const scheduleMove = () => {
  dirty = true
  if (syncing) return
  syncing = true
  clearTimeout(navTimer)
  navTimer = setTimeout(() => moveDom(0), 0)
}

const gridKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"])

if (typeof document !== "undefined") {
  document.addEventListener("click", (event) => {
    const target = event.target
    if (target instanceof HTMLElement && target.closest(".nav")) ownedUntil = 0
  }, true)
  document.addEventListener("pointerdown", (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const day = target.closest("button.day")
    if (!(day instanceof HTMLElement)) return
    logical = day.getAttribute("data-iso")
    ownedUntil = 0
  }, true)
  document.addEventListener("focusin", (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches("button.day")) return
    const iso = target.getAttribute("data-iso")
    if (syncing) return
    if (Date.now() < ownedUntil && iso !== logical) {
      scheduleMove()
      return
    }
    logical = iso
  }, true)
  const inCalendar = (node: EventTarget | null) =>
    node instanceof HTMLElement && node.closest("button.day, .nav, .grid") !== null
  const onKey = (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return
    if (event.altKey || event.ctrlKey || event.metaKey || !gridKeys.has(event.key)) return
    const target = event.target
    const onDay = target instanceof HTMLElement && target.matches("button.day")
    if (!onDay && !syncing && !inCalendar(target) && !inCalendar(document.activeElement)) return
    const fromDom = onDay ? target.getAttribute("data-iso") : null
    const from = logical ?? fromDom
    if (from === null) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    logical = nextAvailable(from, event.key, event.shiftKey)
    ownedUntil = Date.now() + 400
    scheduleMove()
  }
  document.addEventListener("keydown", onKey, true)
  const bindDays = () => {
    for (const button of document.querySelectorAll("button.day")) {
      if (!(button instanceof HTMLButtonElement) || button.dataset.keyBound === "yes") continue
      button.dataset.keyBound = "yes"
      button.addEventListener("keydown", onKey, true)
    }
  }
  bindDays()
  const watch = document.body ?? document.documentElement
  if (watch) new MutationObserver(bindDays).observe(watch, { childList: true, subtree: true })
  const rejectBlocked = (event: Event) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const day = target.closest("button.day[data-blocked]")
    if (!(day instanceof HTMLElement)) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    pendingBlocked = day.getAttribute("data-iso") ?? ""
    logical = pendingBlocked
    day.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
    if (event.type !== "click") return
    const reject = document.getElementById("reject-blocked")
    if (reject instanceof HTMLButtonElement) reject.click()
  }
  document.addEventListener("pointerdown", rejectBlocked, true)
  document.addEventListener("pointerup", rejectBlocked, true)
  document.addEventListener("click", rejectBlocked, true)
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
    Cleared: ($) => $.evolve({ stay: null, notice: "" }),
    RejectedDay: ($, { iso: blockedIso }) =>
      $.evolve({ stay: null, notice: `${shortDate(blockedIso)} is an unavailable night. Choose another check-in.` })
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
          const summary = anchor === null || blockedCheckIn
            ? kept
            : `Check-in ${human(anchor)}. Now choose check-out.`
          const error = blockedCheckIn
            ? `${human(anchor)} is an unavailable night. Choose another check-in.`
            : model.notice
          return calendar.root(h.div).children(
            h.div.class("nav").children(
              calendar.previous(h.button.attr("aria-label", "Prev")).children("Prev"),
              month.heading(h.h2).children(month.title),
              calendar.next(h.button.attr("aria-label", "Next")).children("Next")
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
            ),
            h.div.class("status-slot").children(
              h.p.class("summary").attr("role", "status").attr("aria-live", "polite").children(summary),
              error === "" ? null : h.p.class("error").attr("role", "alert").children(error)
            )
          )
        }
      }),
      h.button.attr("type", "button").attr("id", "clear-dates").on("click", Message.Cleared()).children("Clear dates"),
      h.button
        .attr("type", "button")
        .attr("id", "reject-blocked")
        .attr("hidden", "")
        .attr("tabindex", "-1")
        .on("click", () => Message.RejectedDay({ iso: pendingBlocked }))
        .children("Reject blocked day")
    )
  }
})

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(HotelCalendar, {}, root)).pipe(Effect.runFork)
