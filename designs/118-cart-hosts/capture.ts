/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { writeFileSync } from "node:fs"
import { Effect } from "effect"
import { OpenTuiTest } from "@effect/ui-opentui/testing"
import { CartTui } from "./tui.ts"

const banner = `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
`

const program = Effect.gen(function*() {
  const app = yield* OpenTuiTest.mount(CartTui, {}, { width: 80, height: 24 })
  yield* app.settle
  const frames: Array<{ label: string; cols: number; rows: number; text: string }> = []
  const shot = (label: string, cols: number, rows: number) => {
    frames.push({ label, cols, rows, text: app.captureFrame() })
  }
  shot("empty", 80, 24)
  yield* app.pressKey("a")
  yield* app.pressKey("n")
  yield* app.pressKey("x")
  yield* app.settle
  shot("same-actions", 80, 24)
  yield* app.resize(120, 40)
  yield* app.settle
  shot("wide", 120, 40)
  return frames
}).pipe(Effect.scoped)

const frames = await Effect.runPromise(program)
const json = JSON.stringify(frames)
writeFileSync(new URL("./frames.json", import.meta.url), json)
const page = `${banner}<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>118 Cart terminal frames</title>
<style>
:root{color-scheme:dark} body{margin:0;background:#10120e;color:#f4f0e6;font:16px/1.4 ui-sans-serif,system-ui,sans-serif}
main{max-width:960px;margin:0 auto;padding:16px} pre{background:#1a1d16;border:1px solid #3c4033;padding:12px;overflow:auto;font:14px/1.2 ui-monospace,monospace}
button{min-height:44px;min-width:44px;margin:0 8px 8px 0;background:#d6f25c;color:#14160c;border:0;border-radius:8px;padding:8px 14px}
button:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
</style></head><body><main>
<p>Effect UI · terminal view of the shared cart</p><h1>Cart frames</h1>
<p>Keys a, n, x match Add mug, Add notebook, Remove mug on the web view.</p>
<p id="meta"></p><pre id="frame"></pre><div id="nav"></div>
<script type="application/json" id="frames">${json.replaceAll("<", "\\u003c")}</script>
<script>
const frames = JSON.parse(document.getElementById("frames").textContent)
let i = 0
function show(n){ i=n; const f=frames[i]; document.getElementById("meta").textContent=f.label+" · "+f.cols+"x"+f.rows; document.getElementById("frame").textContent=f.text }
const nav=document.getElementById("nav")
frames.forEach((f,n)=>{ const b=document.createElement("button"); b.type="button"; b.textContent=f.label; b.addEventListener("click",()=>show(n)); nav.append(b) })
show(frames.length - 2)
</script></main></body></html>`
writeFileSync(new URL("./player.html", import.meta.url), page)
console.log(`captured ${frames.length} frames`)
