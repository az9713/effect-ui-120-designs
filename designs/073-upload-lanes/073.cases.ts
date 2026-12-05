/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { UploadLanes } from "./main.ts"

const job = (n: number, status: "Running" | "Queued" | "Done" | "Cancelled" | "Dropped", ms = 0) => ({
  job: n,
  name: `Sample file ${n + 1}`,
  status,
  wait: 400,
  ms
})

export const UploadCases = Case.make(UploadLanes, {
  idle: {},
  concurrent: {
    model: {
      lanes: [
        { lane: "concurrent", jobs: [job(0, "Running"), job(1, "Running"), job(2, "Running")] },
        { lane: "switch", jobs: [] },
        { lane: "queue", jobs: [] }
      ]
    }
  },
  "switch-cancelled": {
    model: {
      lanes: [
        { lane: "concurrent", jobs: [] },
        { lane: "switch", jobs: [job(0, "Cancelled", 284), job(1, "Cancelled", 285), job(2, "Running")] },
        { lane: "queue", jobs: [] }
      ]
    }
  },
  queued: {
    model: {
      lanes: [
        { lane: "concurrent", jobs: [] },
        { lane: "switch", jobs: [] },
        { lane: "queue", jobs: [job(0, "Running"), job(1, "Queued"), job(2, "Queued")] }
      ]
    }
  }
})
