Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 089 Booking Play report

A whole booking flow run as two Play tests, with no browser. The output is `report.html`.

- `Booking.ts`: pick a seat, Hold seat, Confirm booking. `HoldSeat` and `ConfirmBooking` are `Command.Service`s that each take 200 ms of Clock time. A `hold-timer` Subscription runs only while the seat is held, and sends `HoldExpired` after 30 minutes.
- `Booking.play.test.ts` mounts the component on `TestHost` with `HtmlPlay` and the real Command Layers. Only the clock is fake: `TestClock.adjust` moves time.
- Test 1 books at 29 minutes; one hour later the status still reads "Booked: BK-A2", because the timer stopped with the hold.
- Test 2 checks the edge: at 29 min 59 s the seat is still held; 1 second later the status reads "Your hold expired." and Confirm is disabled.
- The report gives the TestClock time and the wall time of each step. On the first run: 30 minutes of hold in 75 ms of wall time, mount included.

```bash
npx vitest run designs/089-booking-play
```

`npm test` runs it too (`vitest.config.ts` now also includes `*.play.test.ts`), and rewrites `report.html`, so the wall times change on each run. Open `designs/089-booking-play/report.html`. axe WCAG 2 A/AA on the report: 0 violations.

Rough agent time: 12 minutes. Line count: 90, from `wc -l` of `Booking.ts`, excluding the test.
