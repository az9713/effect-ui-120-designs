/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { DevTools } from "@effect/ui-devtools"
import { Clock, Context, Duration, Effect, Layer, PubSub, Schema, Stream } from "effect"
import { Command, Component, Head, Subscription, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

const LaneName = Schema.Literals(["concurrent", "switch", "queue"])
type LaneName = typeof LaneName.Type
// Running, Cancelled and Done come only from the runtime: a job's own start, its
// interrupt finalizer, or its result. Dropped is a queued job the user cancelled
// before its body ran, so no finalizer exists to report it.
const Status = Schema.Literals(["Queued", "Running", "Done", "Cancelled", "Dropped"])
type Status = typeof Status.Type
const Job = Schema.Struct({
  job: Schema.Number,
  name: Schema.String,
  status: Status,
  wait: Schema.Number,
  ms: Schema.Number
})
type Job = typeof Job.Type
const Lane = Schema.Struct({ lane: LaneName, jobs: Schema.Array(Job) })

const Message = UiSchema.TaggedEnum({
  ClickedBurst: { lane: LaneName },
  ClickedAdd: { lane: LaneName },
  ClickedCancel: { lane: LaneName },
  FinishedJob: { lane: LaneName, job: Schema.Number },
  Advanced: { lane: LaneName, job: Schema.Number },
  JobStarted: { lane: LaneName, job: Schema.Number },
  JobInterrupted: { lane: LaneName, job: Schema.Number, ms: Schema.Number }
})

// An interrupted Command dispatches nothing (effect/ui Command.interrupt docs), so
// the job's finalizer reports through this service and a Subscription reads it.
interface JobEvent {
  readonly lane: LaneName
  readonly job: number
  readonly ms: number | undefined
}
class JobEvents extends Context.Service<JobEvents, PubSub.PubSub<JobEvent>>()("lanes/JobEvents") {
  static readonly layer = Layer.effect(JobEvents, PubSub.unbounded<JobEvent>())
}

const args = { lane: Schema.String, job: Schema.Number, wait: Schema.Number }
// Built once per Layer: the job body captures JobEvents, so the Command needs nothing at run time.
const body = Effect.gen(function*() {
  const events = yield* JobEvents
  return ({ lane, job, wait }: { readonly lane: string; readonly job: number; readonly wait: number }) =>
    Effect.gen(function*() {
      const started = yield* Clock.currentTimeMillis
      const id = { lane: lane as LaneName, job }
      yield* PubSub.publish(events, { ...id, ms: undefined })
      return yield* Effect.sleep(Duration.millis(wait)).pipe(
        Effect.as(Message.FinishedJob(id)),
        Effect.onInterrupt(() =>
          Effect.flatMap(Clock.currentTimeMillis, (now) => PubSub.publish(events, { ...id, ms: now - started }))
        )
      )
    })
})

class ConcurrentJob extends Command.Service<ConcurrentJob>()("lanes/ConcurrentJob", {
  args, success: Message, mode: "concurrent", group: ["lane"]
}) {
  static readonly layer = this.toLayer(body)
}
class SwitchJob extends Command.Service<SwitchJob>()("lanes/SwitchJob", {
  args, success: Message, mode: "switch", group: ["lane"]
}) {
  static readonly layer = this.toLayer(body)
}
class QueueJob extends Command.Service<QueueJob>()("lanes/QueueJob", {
  args, success: Message, mode: "queue", group: ["lane"]
}) {
  static readonly layer = this.toLayer(body)
}
class SwitchAdvance extends Command.Service<SwitchAdvance>()("lanes/SwitchAdvance", {
  args: { lane: Schema.String, job: Schema.Number },
  success: Message,
  mode: "concurrent"
}) {
  static readonly layer = this.toLayer(({ lane, job }) =>
    Effect.sleep(Duration.millis(280)).pipe(
      Effect.as(Message.Advanced({ lane: lane as LaneName, job }))
    )
  )
}

const commandFor = (lane: LaneName) =>
  lane === "concurrent" ? ConcurrentJob : lane === "switch" ? SwitchJob : QueueJob

const newJob = (job: number): Job => ({ job, name: `Sample file ${job + 1}`, wait: 400 + (job % 3) * 350, status: "Queued", ms: 0 })

const jobsOf = (lanes: ReadonlyArray<typeof Lane.Type>, lane: LaneName) =>
  lanes.find((row) => row.lane === lane)?.jobs ?? []

const setJob = (lanes: ReadonlyArray<typeof Lane.Type>, lane: LaneName, job: number, next: (job: Job) => Job) =>
  lanes.map((row) => row.lane === lane ? { lane, jobs: row.jobs.map((item) => item.job === job ? next(item) : item) } : row)

const addJobs = (lanes: ReadonlyArray<typeof Lane.Type>, lane: LaneName, jobs: ReadonlyArray<Job>) =>
  lanes.map((row) => row.lane === lane ? { lane, jobs: [...row.jobs, ...jobs] } : row)

const isBusy = (jobs: ReadonlyArray<Job>) => jobs.some((job) => job.status === "Running" || job.status === "Queued")

const run = (lane: LaneName, job: Job) => commandFor(lane).make({ lane, job: job.job, wait: job.wait })

const events = Subscription.make(
  "job-events",
  Stream.unwrap(Effect.gen(function*() {
    return Stream.fromPubSub(yield* JobEvents)
  })).pipe(
    Stream.map(({ lane, job, ms }) =>
      ms === undefined ? Message.JobStarted({ lane, job }) : Message.JobInterrupted({ lane, job, ms })
    )
  )
)

export const UploadLanes = Html.component({
  name: "UploadLanes",
  model: Schema.Struct({ lanes: Schema.Array(Lane) }),
  message: Message
}).make({
  init: () => ({
    lanes: [
      { lane: "concurrent" as const, jobs: [] },
      { lane: "switch" as const, jobs: [] },
      { lane: "queue" as const, jobs: [] }
    ]
  }),
  subscriptions: () => [events],
  update: {
    ClickedBurst: ($, { lane }) => {
      if (isBusy(jobsOf($.model.lanes, lane))) return $.model
      const first = jobsOf($.model.lanes, lane).length
      const jobs = [0, 1, 2].map((n) => newJob(first + n))
      const step = $.evolve({ lanes: (lanes) => addJobs(lanes, lane, jobs) })
      if (lane === "switch") return step.run(run(lane, jobs[0]!), SwitchAdvance.make({ lane, job: first + 1 }))
      return step.run(...jobs.map((job) => run(lane, job)))
    },
    ClickedAdd: ($, { lane }) => {
      const job = newJob(jobsOf($.model.lanes, lane).length)
      return $.evolve({ lanes: (lanes) => addJobs(lanes, lane, [job]) }).run(run(lane, job))
    },
    Advanced: ($, { lane, job }) => {
      const current = jobsOf($.model.lanes, lane).find((item) => item.job === job)
      if (current === undefined || current.status !== "Queued") return $.model
      const step = $.run(run(lane, current))
      const next = jobsOf($.model.lanes, lane).find((item) => item.job === job + 1 && item.status === "Queued")
      return next === undefined ? step : step.run(SwitchAdvance.make({ lane, job: job + 1 }))
    },
    JobStarted: ($, { lane, job }) =>
      $.evolve({ lanes: (lanes) => setJob(lanes, lane, job, (item) => ({ ...item, status: "Running" })) }),
    JobInterrupted: ($, { lane, job, ms }) =>
      $.evolve({ lanes: (lanes) => setJob(lanes, lane, job, (item) => ({ ...item, status: "Cancelled", ms })) }),
    FinishedJob: ($, { lane, job }) =>
      $.evolve({ lanes: (lanes) => setJob(lanes, lane, job, (item) => ({ ...item, status: "Done" })) }),
    ClickedCancel: ($, { lane }) =>
      $.evolve({
        lanes: (lanes) =>
          lanes.map((row) =>
            row.lane === lane
              ? { lane, jobs: row.jobs.map((job) => job.status === "Queued" ? { ...job, status: "Dropped" as const } : job) }
              : row
          )
      }).run(Command.interrupt(commandFor(lane), { lane }), Command.interrupt(SwitchAdvance))
  },
  head: () => [Head.title("Upload lanes")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Command modes"),
      h.h1.children("Upload lanes"),
      h.p.class("muted").children(
        "Three sample files, three ways. Nothing is uploaded. Running, Cancelled and Done come from the runtime, not from this page: a cancelled job reports from its own interrupt finalizer. Use Add a file on a busy lane to see the mode decide. Open the inspector for the Command log."
      ),
      h.div.class("lanes").children(
        model.lanes.map((row) => {
          const copy = row.lane === "concurrent"
            ? ["Concurrent", "Concurrent – every file runs at once."]
            : row.lane === "switch"
              ? ["Switch", "Switch – a new file interrupts the one that is running."]
              : ["Queue", "Queue – one file at a time, in order."]
          const busy = isBusy(row.jobs)
          const count = (status: Status) => row.jobs.filter((job) => job.status === status).length
          const done = count("Done")
          const cancelled = count("Cancelled") + count("Dropped")
          const summary = row.jobs.length === 0
            ? "Lane idle"
            : busy
              ? "Lane busy"
              : [cancelled > 0 ? `${cancelled} cancelled` : "", done > 0 ? `${done} done` : ""].filter(Boolean).join(", ")
          return h.section.class("lane").key(row.lane).children(
            h.h2.children(copy[0]),
            h.p.class("muted").children(copy[1]),
            h.p.attr("role", "status").children(summary),
            h.div.class("actions").children(
              h.button.class("primary").disabled(busy).on("click", Message.ClickedBurst({ lane: row.lane })).children("Run burst"),
              h.button.on("click", Message.ClickedAdd({ lane: row.lane })).children("Add a file"),
              h.button.disabled(!busy).on("click", Message.ClickedCancel({ lane: row.lane })).children("Cancel")
            ),
            h.ul.children(
              row.jobs.map((job) =>
                h.li.key(`${row.lane}-${job.job}`).children(
                  h.span.children(job.name),
                  h.span.class(job.status).children(
                    job.status === "Cancelled" ? `Cancelled at ${job.ms} ms` : job.status === "Dropped" ? "Cancelled before start" : job.status
                  )
                )
              )
            )
          )
        })
      )
    )
}).pipe(
  Component.provide(
    Layer.mergeAll(ConcurrentJob.layer, SwitchJob.layer, QueueJob.layer, SwitchAdvance.layer).pipe(
      Layer.provideMerge(JobEvents.layer)
    )
  )
)

const root = document.getElementById("root")
if (root) {
  BrowserHost.mount(UploadLanes, {}, root).pipe(
    Layer.provide(DevTools.layer({ position: "BottomRight", webMcp: false })),
    Layer.launch,
    Effect.runFork
  )
}
