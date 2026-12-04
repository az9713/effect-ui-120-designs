/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const source = resolve("docs/qa/pilot/087-vitest.json")
const raw = JSON.parse(readFileSync(source, "utf8"))
for (const file of raw.testResults ?? []) {
  if (typeof file.name === "string") file.name = file.name.split("/designs/").pop() ?? "story"
}
writeFileSync(source, JSON.stringify(raw))
const tests = []
const files = raw.testResults ?? raw.testModules ?? []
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
main{max-width:800px;margin:0 auto;padding:16px} table{border-collapse:collapse;width:100%}
td,th{border-bottom:1px solid #3c4033;text-align:left;padding:10px;min-height:44px}
a:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
</style></head><body><main>
<p>Effect UI · Story</p>
<h1>Cart Story report</h1>
<p>${passed} of ${tests.length} tests passed. Messages were sent to update, and Place order was resolved by hand.</p>
<table><thead><tr><th>Test</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
</main></body></html>`
writeFileSync(resolve("designs/087-cart-story/report.html"), html)
writeFileSync(resolve("docs/qa/pilot/087-report.html"), html)
console.log(`report ${passed}/${tests.length}`)
if (passed !== tests.length || tests.length === 0) process.exit(1)
