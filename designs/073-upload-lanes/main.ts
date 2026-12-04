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
  FinishedJob: { lane: LaneName, job: Schema.Number }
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

const commandFor = (lane: LaneName) =>
  lane === "concurrent" ? ConcurrentJob : lane === "switch" ? SwitchJob : QueueJob

const burstJobs = (lane: LaneName): Array<Job> =>
  [0, 1, 2].map((job) => ({
    job,
    name: `Sample file ${job + 1}`,
    wait: 400 + job * 350,
    status: (lane === "switch" && job < 2
      ? "Cancelled"
      : lane === "queue" && job > 0
      ? "Queued"
      : "Running") as Status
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
      if (lane === "switch") return step.run(SwitchJob.make(a), SwitchJob.make(b), SwitchJob.make(c))
      return step.run(QueueJob.make(a), QueueJob.make(b), QueueJob.make(c))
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
      }).run(Command.interrupt(commandFor(lane), { lane })),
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
      h.p.class("muted").children("Same three-file burst. No network: each file is a timer. Switch keeps the latest. Queue runs one at a time. A busy lane ignores another burst."),
      h.div.class("lanes").children(
        model.lanes.map((row) =>
          h.section.class("lane").key(row.lane).children(
            h.h2.children(row.lane),
            h.p.class("muted").children(
              h.isRunning(commandFor(row.lane), { lane: row.lane }) ? "Lane busy" : "Lane idle"
            ),
            h.div.class("actions").children(
              h.button.class("primary").on("click", Message.ClickedBurst({ lane: row.lane })).children("Run burst"),
              h.button.on("click", Message.ClickedCancel({ lane: row.lane })).children("Cancel")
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
        )
      )
    )
}).pipe(Component.provide(Layer.mergeAll(ConcurrentJob.layer, SwitchJob.layer, QueueJob.layer)))

const root = document.getElementById("root")
if (root) Layer.launch(BrowserHost.mount(UploadLanes, {}, root)).pipe(Effect.runFork)
