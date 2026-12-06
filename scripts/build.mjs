/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { build, createBuilder } from "vite"

const banner = `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
`

const designs = [
  "001-palette",
  "017-country-picker",
  "032-hotel-calendar",
  "052-log-viewer",
  "068-url-search",
  "073-upload-lanes",
  "074-cached-search",
  "078-failure-isolation",
  "079-launch-page",
  "081-shipped-results",
  "083-checkout-timeline",
  "084-time-travel-todo",
  "087-cart-story",
  "118-cart-hosts",
  "119-snake-hosts",
  "121-feature-swap",
  "122-agent-drives",
  "123-release-trace"
]

for (const dir of designs) {
  const root = resolve("designs", dir)
  console.log(`build ${dir}`)
  const config = { configFile: resolve(root, "vite.config.ts"), root }
  if (dir === "079-launch-page" || dir === "081-shipped-results") {
    const builder = await createBuilder(config)
    await builder.buildApp()
  } else {
    await build(config)
  }
  const file = resolve(root, "dist/index.html")
  const html = readFileSync(file, "utf8")
  if (!html.includes("Copyright (c) 2023 Effectful Technologies Inc")) {
    writeFileSync(file, banner + html)
  }
}

console.log("build ok")
