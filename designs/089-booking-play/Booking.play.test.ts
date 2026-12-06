/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { afterAll, assert, layer } from "@effect/vitest"
import { Clock, Effect, Layer } from "effect"
import { TestClock } from "effect/testing"
import { Component } from "effect/ui"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { Booking, ConfirmBooking, HoldSeat } from "./Booking.ts"

// Real Command bodies. Only the clock is fake.
const BookingTest = Booking.pipe(Component.provide(Layer.merge(HoldSeat.layer, ConfirmBooking.layer)))
const status = HtmlLocator.role("status")
const button = (name: string) => HtmlLocator.role("button", { name })

interface Row { readonly test: string; readonly step: string; readonly clock: string; readonly status: string; readonly wallMs: number }
const rows: Array<Row> = []
const fmt = (ms: number) => `${String(Math.floor(ms / 60_000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`

const record = (test: string, step: string, text: string, started: number) =>
  Effect.gen(function*() {
    const now = yield* Clock.currentTimeMillis
    rows.push({ test, step, clock: fmt(now), status: text, wallMs: Math.round(performance.now() - started) })
  })

layer(TestHost.layer(), { buildPerTest: true })("089 Booking Play", (it) => {
  it.effect("books a seat inside the hold", () =>
    Effect.gen(function*() {
      const t = "books inside the hold"
      const started = performance.now()
      const play = yield* HtmlPlay.make(BookingTest, {})
      yield* play.click(button("Seat A2"))
      yield* play.click(button("Hold seat"))
      yield* TestClock.adjust("200 millis")
      yield* play.expect(status).toHaveText("Seat A2 is held for 30 minutes.")
      yield* record(t, "Hold seat, then 200 ms", "Seat A2 is held for 30 minutes.", started)
      yield* TestClock.adjust("29 minutes")
      yield* play.click(button("Confirm booking"))
      yield* TestClock.adjust("200 millis")
      yield* play.expect(status).toHaveText("Booked: BK-A2")
      yield* record(t, "29 minutes later, Confirm, then 200 ms", "Booked: BK-A2", started)
      yield* TestClock.adjust("1 hour")
      yield* play.expect(status).toHaveText("Booked: BK-A2")
      yield* record(t, "1 hour later: no expiry after booking", "Booked: BK-A2", started)
    }))

  it.effect("expires the hold after 30 minutes", () =>
    Effect.gen(function*() {
      const t = "expires the hold"
      const started = performance.now()
      const play = yield* HtmlPlay.make(BookingTest, {})
      yield* play.click(button("Seat B1"))
      yield* play.click(button("Hold seat"))
      yield* TestClock.adjust("200 millis")
      yield* record(t, "Hold seat, then 200 ms", "Seat B1 is held for 30 minutes.", started)
      yield* TestClock.adjust("29 minutes")
      yield* TestClock.adjust("59 seconds")
      yield* play.expect(status).toHaveText("Seat B1 is held for 30 minutes.")
      yield* record(t, "29 min 59 s later: still held", "Seat B1 is held for 30 minutes.", started)
      yield* TestClock.adjust("1 second")
      yield* play.expect(status).toHaveText("Your hold expired. Pick a seat again.")
      yield* play.expect(button("Confirm booking")).toBeDisabled()
      yield* record(t, "1 s later: 30 minutes reached", "Your hold expired. Pick a seat again.", started)
      assert.strictEqual(play.root.model()?.status, "expired")
    }))
})

afterAll(() => {
  const body = rows.map((r) =>
    `<tr><td>${r.test}</td><td>${r.step}</td><td>${r.clock}</td><td>${r.status}</td><td>${r.wallMs}</td></tr>`
  ).join("")
  const wall = Math.max(...rows.filter((r) => r.test === "expires the hold").map((r) => r.wallMs))
  const html = `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>089 Booking Play report</title>
<style>
body{margin:0;background:#10120e;color:#f4f0e6;font:17px/1.5 ui-sans-serif,system-ui,sans-serif}
main{max-width:960px;margin:0 auto;padding:16px} .k{font:12px/1.4 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#d6f25c}
.big{font:600 28px/1.2 ui-monospace,monospace;color:#d6f25c} .muted{color:#cfc8b6}
.scroll{overflow-x:auto} .scroll:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
table{border-collapse:collapse;width:max-content;min-width:100%} td,th{border-bottom:1px solid #3c4033;text-align:left;padding:8px 10px;vertical-align:top}
</style></head><body><main>
<p class="k">Effect UI · Play</p>
<h1>Booking Play report</h1>
<p>Two Play tests mount the booking component on <code>TestHost</code> with its real Commands. No browser runs. The TestClock owns time, so a 30-minute hold expires in milliseconds of wall time.</p>
<p class="big">30 minutes of hold in ${wall} ms of wall time</p>
<p class="muted">Clock is the TestClock time (mm:ss.ms). Wall ms is real time since the test started, including the mount.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Steps"><table><thead><tr><th>Test</th><th>Step</th><th>Clock</th><th>Status shown</th><th>Wall ms</th></tr></thead><tbody>${body}</tbody></table></div>
</main></body></html>
`
  writeFileSync(resolve("designs/089-booking-play/report.html"), html)
})
