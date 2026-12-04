/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * Launch each terminal entry and exit. EFFECT_UI_SMOKE skips the OpenTUI
 * renderer so a missing import (the package-root redis crash) fails the step.
 */
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"

const bun = process.env.BUN ?? (existsSync("/home/ubuntu/.bun/bin/bun") ? "/home/ubuntu/.bun/bin/bun" : "bun")
const entries = [
  "designs/092-task-board/main.ts",
  "designs/118-cart-hosts/tui-main.ts"
]

const run = (file) => new Promise((resolve) => {
  const child = spawn(bun, [file], {
    env: { ...process.env, EFFECT_UI_SMOKE: "1" },
    stdio: ["ignore", "pipe", "pipe"]
  })
  let out = ""
  let err = ""
  child.stdout.on("data", (chunk) => { out += chunk })
  child.stderr.on("data", (chunk) => { err += chunk })
  child.on("exit", (code) => resolve({ file, code, out, err }))
})

for (const file of entries) {
  const result = await run(file)
  if (result.code !== 0 || /Cannot find package/.test(result.err)) {
    console.error(result.file, "failed", result.code)
    console.error(result.err || result.out)
    process.exit(1)
  }
  console.log(result.file, result.out.trim())
}
