/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Clock, Effect, Schema, Stream } from "effect"
import { Command, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const HOLD = "30 minutes"

export const Message = UiSchema.TaggedEnum({
  Picked: { seat: Schema.String },
  ClickedHold: {},
  Held: { until: Schema.Number },
  ClickedConfirm: {},
  Confirmed: { ref: Schema.String },
  HoldExpired: {}
})

// A fake booking API: each call takes 200 ms of Clock time.
export class HoldSeat extends Command.Service<HoldSeat>()("booking/HoldSeat", {
  args: { seat: Schema.String },
  success: Message
}) {
  static readonly layer = this.toLayer(() =>
    Effect.sleep("200 millis").pipe(
      Effect.andThen(Clock.currentTimeMillis),
      Effect.map((now) => Message.Held({ until: now + 30 * 60_000 }))
    )
  )
}

export class ConfirmBooking extends Command.Service<ConfirmBooking>()("booking/ConfirmBooking", {
  args: { seat: Schema.String },
  success: Message,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(({ seat }) =>
    Effect.sleep("200 millis").pipe(Effect.as(Message.Confirmed({ ref: `BK-${seat}` })))
  )
}

// The hold timer runs only while a seat is held. The test's TestClock owns it.
const holdTimer = Subscription.make(
  "hold-timer",
  Stream.fromEffect(Effect.sleep(HOLD)).pipe(Stream.map(() => Message.HoldExpired()))
)

const Status = Schema.Literals(["choosing", "holding", "held", "confirming", "booked", "expired"])

export const Booking = Html.component({
  name: "Booking",
  model: Schema.Struct({ seat: Schema.NullOr(Schema.String), status: Status, until: Schema.Number, ref: Schema.String }),
  message: Message
}).make({
  init: () => ({ seat: null, status: "choosing" as const, until: 0, ref: "" }),
  subscriptions: ($) => [$.model.status === "held" && holdTimer],
  update: {
    Picked: ($, { seat }) => $.model.status === "choosing" || $.model.status === "expired"
      ? $.set({ ...$.model, seat, status: "choosing" })
      : $.model,
    ClickedHold: ($) => $.model.seat === null ? $.model : $.set({ ...$.model, status: "holding" }).run(HoldSeat.make({ seat: $.model.seat })),
    Held: ($, { until }) => $.set({ ...$.model, status: "held", until }),
    ClickedConfirm: ($) =>
      $.model.status !== "held" || $.model.seat === null
        ? $.model
        : $.set({ ...$.model, status: "confirming" }).run(ConfirmBooking.make({ seat: $.model.seat })),
    Confirmed: ($, { ref }) => $.set({ ...$.model, status: "booked", ref }),
    HoldExpired: ($) => $.model.status === "held" ? $.set({ ...$.model, status: "expired" }) : $.model
  },
  view: (h, model) =>
    h.main(
      h.h1("Book a seat"),
      h.div(["A1", "A2", "B1"].map((seat) =>
        h.button.key(seat).attr("aria-pressed", model.seat === seat ? "true" : "false")
          .on("click", Message.Picked({ seat })).children(`Seat ${seat}`)
      )),
      h.button.disabled(model.seat === null || model.status !== "choosing").on("click", Message.ClickedHold()).children("Hold seat"),
      h.button.disabled(model.status !== "held").on("click", Message.ClickedConfirm()).children("Confirm booking"),
      h.p.attr("role", "status").children(
        model.status === "booked" ? `Booked: ${model.ref}`
          : model.status === "expired" ? "Your hold expired. Pick a seat again."
          : model.status === "held" ? `Seat ${model.seat} is held for 30 minutes.`
          : model.status === "holding" ? "Holding…"
          : model.status === "confirming" ? "Confirming…"
          : "Pick a seat."
      )
    )
})
