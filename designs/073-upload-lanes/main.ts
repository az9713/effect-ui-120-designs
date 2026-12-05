/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Duration, Effect, Layer, Schema } from "effect"
import { Command, Component, Head, UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

const LaneName = Schema.Literals(["concurrent", "switch", "queue"])
type LaneName = typeof LaneName.Type
const Status = Schema.Literals(["Running", "Queued", "Done", "Cancelled"])
type Status = typeof Status.Type
const Job = Schema.Struct({
  job: Schema.Number,
  name: Schema.String,
  status: Status,
  wait: Schema.Number
})
type Job = typeof Job.Type
const Lane = Schema.Struct({ lane: LaneName, jobs: Schema.Array(Job) })

const Message = UiSchema.TaggedEnum({
  ClickedBurst: { lane: LaneName },
  ClickedCancel: { lane: LaneName },
  FinishedJob: { lane: LaneName, job: Schema.Number },
  Advanced: { lane: LaneName, job: Schema.Number }
})

const args = { lane: Schema.String, job: Schema.Number, wait: Schema.Number }
const body = ({ lane, job, wait }: { lane: string; job: number; wait: number }) =>
  Effect.sleep(Duration.millis(wait)).pipe(
    Effect.as(Message.FinishedJob({ lane: lane as LaneName, job }))
  )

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

const burstJobs = (lane: LaneName): Array<Job> =>
  [0, 1, 2].map((job) => ({
    job,
    name: `Sample file ${job + 1}`,
    wait: 400 + job * 350,
    status: ((lane === "queue" || lane === "switch") && job > 0 ? "Queued" : "Running") as Status
  }))

const replace = (lanes: ReadonlyArray<typeof Lane.Type>, lane: LaneName, jobs: ReadonlyArray<Job>) =>
  lanes.map((row) => row.lane === lane ? { lane, jobs } : row)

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
  update: {
    ClickedBurst: ($, { lane }) => {
      const busy = $.model.lanes.some((row) =>
        row.lane === lane && row.jobs.some((job) => job.status === "Running" || job.status === "Queued")
      )
      if (busy) return $.model
      const jobs = burstJobs(lane)
      const step = $.evolve({ lanes: (lanes) => replace(lanes, lane, jobs) })
      const a = { lane, job: jobs[0]!.job, wait: jobs[0]!.wait }
      const b = { lane, job: jobs[1]!.job, wait: jobs[1]!.wait }
      const c = { lane, job: jobs[2]!.job, wait: jobs[2]!.wait }
      if (lane === "concurrent") return step.run(ConcurrentJob.make(a), ConcurrentJob.make(b), ConcurrentJob.make(c))
      if (lane === "switch") return step.run(SwitchJob.make(a), SwitchAdvance.make({ lane, job: 1 }))
      return step.run(QueueJob.make(a), QueueJob.make(b), QueueJob.make(c))
    },
    Advanced: ($, { lane, job }) => {
      const row = $.model.lanes.find((item) => item.lane === lane)
      const current = row?.jobs.find((item) => item.job === job)
      if (row === undefined || current === undefined) return $.model
      const jobs = row.jobs.map((item) => {
        if (item.job === job) return { ...item, status: "Running" as const }
        if (item.status === "Running") return { ...item, status: "Cancelled" as const }
        return item
      })
      const step = $.evolve({ lanes: (lanes) => replace(lanes, lane, jobs) })
        .run(SwitchJob.make({ lane, job, wait: current.wait }))
      return job < 2 ? step.run(SwitchAdvance.make({ lane, job: job + 1 })) : step
    },
    ClickedCancel: ($, { lane }) =>
      $.evolve({
        lanes: (lanes) =>
          replace(
            lanes,
            lane,
            (lanes.find((row) => row.lane === lane)?.jobs ?? []).map((job) =>
              job.status === "Done" ? job : { ...job, status: "Cancelled" as const }
            )
          )
      }).run(Command.interrupt(commandFor(lane), { lane }), Command.interrupt(SwitchAdvance)),
    FinishedJob: ($, { lane, job }) =>
      $.evolve({
        lanes: (lanes) =>
          lanes.map((row) => {
            if (row.lane !== lane) return row
            let promoted = false
            const jobs = row.jobs.map((item) => {
              if (item.job === job && item.status === "Running") return { ...item, status: "Done" as const }
              if (lane === "queue" && !promoted && item.status === "Queued") {
                promoted = true
                return { ...item, status: "Running" as const }
              }
              return item
            })
            return { ...row, jobs }
          })
      })
  },
  head: () => [Head.title("Upload lanes")],
  view: (h, model) =>
    h.main.class("page").children(
      h.p.class("kicker").children("Effect UI · Command modes"),
      h.h1.children("Upload lanes"),
      h.p.class("muted").children("Three sample files, three ways. Nothing is uploaded. A busy lane will not start another burst."),
      h.div.class("lanes").children(
        model.lanes.map((row) => {
          const copy = row.lane === "concurrent"
            ? ["Concurrent", "Concurrent – all three at once."]
            : row.lane === "switch"
              ? ["Switch", "Switch – a new file replaces the one that is running."]
              : ["Queue", "Queue – one file at a time, in order."]
          const busy = row.jobs.some((job) => job.status === "Running" || job.status === "Queued")
          const done = row.jobs.filter((job) => job.status === "Done").length
          const cancelled = row.jobs.filter((job) => job.status === "Cancelled").length
          const settled = row.jobs.length > 0 && !busy
          const summary = settled
            ? cancelled > 0 && done > 0
              ? `${cancelled} cancelled, ${done} done`
              : done > 0
                ? `${done} done`
                : `${cancelled} cancelled`
            : busy
              ? "Lane busy"
              : "Lane idle"
          return h.section.class("lane").key(row.lane).children(
            h.h2.children(copy[0]),
            h.p.class("muted").children(copy[1]),
            h.p.attr("role", "status").children(summary),
            h.div.class("actions").children(
              h.button.class("primary").disabled(busy).on("click", Message.ClickedBurst({ lane: row.lane })).children("Run burst"),
              h.button.disabled(!busy).on("click", Message.ClickedCancel({ lane: row.lane })).children("Cancel")
            ),
            h.ul.children(
              row.jobs.map((job) =>
                h.li.key(`${row.lane}-${job.job}`).children(
                  h.span.children(job.name),
                  h.span.class(job.status).children(job.status)
                )
              )
            )
          )
        })
      )
    )
}).pipe(Component.provide(Layer.mergeAll(ConcurrentJob.layer, SwitchJob.layer, QueueJob.layer, SwitchAdvance.layer)))

if (typeof document !== "undefined") {
  document.addEventListener("focusout", (event) => {
    const button = event.target
    if (!(button instanceof HTMLButtonElement)) return
    if (event.relatedTarget instanceof HTMLElement) return
    const label = button.textContent?.trim() ?? ""
    const actions = button.parentElement
    setTimeout(() => {
      if (document.activeElement !== document.body) return
      if (label === "Run burst") {
        const cancel = actions?.querySelector("button:not(.primary)")
        if (cancel instanceof HTMLElement) cancel.focus()
      } else if (label === "Cancel") {
        const run = actions?.querySelector("button.primary")
        if (run instanceof HTMLElement) run.focus()
      }
    }, 0)
  })
}

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(UploadLanes, {}, root)).pipe(Effect.runFork)
