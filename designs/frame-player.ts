/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
export interface Shot {
  readonly label: string
  readonly cols: number
  readonly rows: number
  readonly text: string
  readonly about: string
}

export const playerPage = (title: string, intro: string, frames: ReadonlyArray<Shot>) => {
  const json = JSON.stringify(frames).replaceAll("<", "\\u003c")
  return `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>${title}</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#10120e;color:#f4f0e6;font:17px/1.5 ui-sans-serif,system-ui,sans-serif}
main{box-sizing:border-box;width:100%;max-width:100%;padding:20px;overflow:hidden}
h1{font-size:clamp(28px,4vw,40px);line-height:1.15;margin:0 0 8px}
p{margin:0 0 12px}
button{font:inherit;font-size:17px;min-height:44px;min-width:44px;margin:0 8px 8px 0;background:#1a1d16;color:#f4f0e6;border:1px solid #3c4033;border-radius:8px;padding:8px 14px}
button[aria-pressed="true"]{background:#d6f25c;color:#14160c;border-color:transparent}
#stage{box-sizing:border-box;width:100%;max-width:100%;min-width:0;overflow:hidden;padding:8px;margin:0 0 12px;background:#1a1d16;border:1px solid #3c4033;border-radius:8px}
#frame{margin:0;width:max-content;background:transparent;border:0;padding:0;font:14px/1 ui-monospace,ui-monospace,monospace;white-space:pre;transform-origin:top left}
:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}
}
</style></head><body><main>
<p>Effect UI · OpenTUI frames</p><h1>${title}</h1>
<p>${intro}</p>
<p id="meta"></p><p id="about"></p>
<div id="stage" tabindex="0" role="region" aria-label="Terminal frame"><pre id="frame"></pre></div>
<div id="nav"></div>
<script type="application/json" id="frames">${json}</script>
<script>
const frames = JSON.parse(document.getElementById("frames").textContent)
let i = 0
const meta = document.getElementById("meta")
const about = document.getElementById("about")
const pre = document.getElementById("frame")
const stage = document.getElementById("stage")
const nav = document.getElementById("nav")
function fit(){
  pre.style.transform = "none"
  pre.style.lineHeight = "1"
  if (window.innerWidth < 600) {
    pre.style.fontSize = "11px"
    stage.style.overflow = "auto"
    stage.style.height = "min(70vh, 480px)"
    return
  }
  pre.style.fontSize = "14px"
  stage.style.overflow = "hidden"
  const availW = Math.max(40, stage.clientWidth - 16)
  const availH = Math.max(120, window.innerHeight - stage.getBoundingClientRect().top - 88)
  const scale = Math.min(1, availW / Math.max(1, pre.scrollWidth), availH / Math.max(1, pre.scrollHeight))
  pre.style.transform = "scale(" + scale + ")"
  stage.style.height = Math.ceil(pre.scrollHeight * scale + 16) + "px"
}
function show(n){
  i = n
  const f = frames[i]
  meta.textContent = f.label + " · " + f.cols + "×" + f.rows
  about.textContent = f.about
  pre.textContent = f.text
  nav.querySelectorAll("button").forEach((b, idx) => b.setAttribute("aria-pressed", idx === n ? "true" : "false"))
  fit()
}
frames.forEach((f, n) => {
  const b = document.createElement("button")
  b.type = "button"
  b.textContent = f.label
  b.setAttribute("aria-pressed", "false")
  b.addEventListener("click", () => show(n))
  nav.append(b)
})
show(0)
window.addEventListener("resize", fit)
</script></main></body></html>`
}
