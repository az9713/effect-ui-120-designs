/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const source = resolve("docs/qa/pilot/087-vitest.json")
const raw = JSON.parse(readFileSync(source, "utf8"))
for (const file of raw.testResults ?? []) {
  if (typeof file.name === "string") file.name = file.name.split("/designs/").pop() ?? "story"
}
writeFileSync(source, JSON.stringify(raw))
const tests = []
const files = (raw.testResults ?? raw.testModules ?? []).filter((file) => {
  const name = String(file.name ?? "")
  return !name.includes("118-cart-hosts")
})
for (const file of files) {
  const assertions = file.assertionResults ?? file.tasks ?? file.tests ?? []
  for (const test of assertions) {
    tests.push({
      name: test.fullName ?? test.name ?? "test",
      status: test.status ?? (test.result?.state ?? "unknown")
    })
  }
}
if (tests.length === 0 && Array.isArray(raw)) {
  for (const test of raw) tests.push({ name: test.name ?? "test", status: test.status ?? "unknown" })
}

const passed = tests.filter((test) => test.status === "passed" || test.status === "pass").length
const storyPath = resolve("docs/qa/pilot/087-story.json")
const story = existsSync(storyPath) ? JSON.parse(readFileSync(storyPath, "utf8")) : []
const storyRows = story.map((step) => {
  const lines = Array.isArray(step.lines) && step.lines.length > 0 ? step.lines.join(", ") : "Your cart is empty."
  return `<tr><td>${step.step}</td><td>${lines}</td><td>${step.notice || ""}</td><td>${step.receipt || ""}</td><td>${step.command || ""}</td><td>$${Number(step.total).toFixed(2)}</td></tr>`
}).join("")
const rows = tests.map((test) => `<tr><td>${test.name}</td><td>${test.status}</td></tr>`).join("")
mkdirSync(resolve("designs/087-cart-story"), { recursive: true })
mkdirSync(resolve("docs/qa/pilot"), { recursive: true })
const html = `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>087 Cart Story report</title>
<style>
:root{color-scheme:dark} body{margin:0;background:#10120e;color:#f4f0e6;font:17px/1.5 ui-sans-serif,system-ui,sans-serif}
body{overflow-x:hidden} main{max-width:960px;margin:0 auto;padding:16px}
.scroll{overflow-x:auto;max-width:100%;margin:0 0 24px}
.scroll:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
table{border-collapse:collapse;width:max-content;min-width:100%;margin:0}
td,th{border-bottom:1px solid #3c4033;text-align:left;padding:10px;vertical-align:top;white-space:nowrap}
a:focus-visible,button:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
@media (prefers-reduced-motion: reduce){*{scroll-behavior:auto}}
</style></head><body><main>
<p>Effect UI · Story</p>
<h1>Cart Story report</h1>
<p>Each row is one message and the cart after it. Place order stays pending until the test resolves that command by hand. The #118 logic test is not part of this report.</p>
<h2>Messages and state</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Messages and state"><table><thead><tr><th>Step</th><th>Cart</th><th>Notice</th><th>Receipt</th><th>Command</th><th>Total</th></tr></thead><tbody>${storyRows}</tbody></table></div>
<h2>087 tests</h2>
<p>${passed} of ${tests.length} tests passed.</p>
<div class="scroll" tabindex="0" role="region" aria-label="087 tests"><table><thead><tr><th>Test</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
</main></body></html>`
writeFileSync(resolve("designs/087-cart-story/report.html"), html)
writeFileSync(resolve("docs/qa/pilot/087-report.html"), html)
console.log(`report ${passed}/${tests.length} story ${story.length}`)
if (passed !== tests.length || tests.length === 0 || story.length === 0) process.exit(1)
