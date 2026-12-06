/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 *
 * A scripted MCP client: it plays the agent. It calls the DevTools MCP tools
 * against the open page and writes the transcript to session.json.
 *   node designs/122-agent-drives/agent.mjs [--list]
 */
const url = process.env.MCP_URL ?? "http://127.0.0.1:4774/mcp"
let session
let id = 0
export const rpc = async (method, params) => {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...(session ? { "mcp-session-id": session, "mcp-protocol-version": "2025-06-18" } : {})
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params })
  })
  session ??= res.headers.get("mcp-session-id")
  const text = await res.text()
  const json = text.startsWith("{") ? JSON.parse(text) : JSON.parse(text.split("\n").find((l) => l.startsWith("data:")).slice(5))
  if (json.error) throw new Error(`${method}: ${JSON.stringify(json.error)}`)
  return json.result
}
await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "scripted-agent", version: "1" } })
await fetch(url, { method: "POST", headers: { "content-type": "application/json", "mcp-session-id": session, "mcp-protocol-version": "2025-06-18" }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) })
if (process.argv.includes("--list")) {
  const { tools } = await rpc("tools/list", {})
  for (const t of tools) console.log(t.name, JSON.stringify(t.inputSchema.properties ?? {}))
  process.exit(0)
}

const transcript = []
const call = async (name, args = {}, why = "") => {
  const result = await rpc("tools/call", { name, arguments: args })
  const text = (result.content ?? []).map((c) => c.text ?? "").join("\n")
  transcript.push({ tool: name, args, why, text, isError: !!result.isError })
  if (process.argv.includes("--verbose")) console.log(`\n### ${name} ${JSON.stringify(args)}\n${text}`)
  return text
}
const json = (text) => { try { return JSON.parse(text) } catch { return undefined } }
export const run = { call, json, transcript }

if (process.argv[1]?.endsWith("agent.mjs")) {
  const sessions = json(await call("list_sessions", {}, "Find the open page."))?.result ?? []
  const live = sessions.find((s) => s.connected && s.controllable)
  if (live === undefined) throw new Error("No controllable session. Open dist/index.html with the server running.")
  const instances = json(await call("list_instances", {}, "Find the TodoApp instance."))?.result ?? []
  const instance = instances.find((i) => i.component === "TodoApp").instance
  await call("get_message_schema", { instance, tag: "Submitted" }, "Learn what Submitted looks like before sending it.")
  const before = json(await call("get_state", { instance }, "Read the Model before acting."))
  await call("dispatch", {
    instance,
    messages: [
      { _tag: "Typed", draft: "Buy milk" },
      { _tag: "Submitted" },
      { _tag: "Typed", draft: "Write README" },
      { _tag: "Submitted" },
      { _tag: "Toggled", id: 1 }
    ]
  }, "Add two todos and tick the first one, as a user would.")
  await call("wait", { since: live.last, instance, timeout: 5000 }, "Let the queued SaveTodos runs finish.")
  const after = json(await call("get_state", { instance }, "Check the result: 2 todos, 3 changes, all saved."))
  const submitted = json(await call("list_entries", { instance, tag: "Submitted", filter: "messages" }, "Find the first Submitted entry."))
  const seq = submitted?.result?.rows?.[0]?.seq
  await call("get_chain", { seq }, "Explain what the first Submitted caused.")
  await call("show_entry", { seq }, "Paint the page as it was at that entry (time travel).")
  await new Promise((r) => setTimeout(r, Number(process.env.PAUSE_MS ?? 1500)))
  await call("resume", {}, "Show the live page again.")
  const { writeFileSync } = await import("node:fs")
  const out = new URL("./session.json", import.meta.url)
  writeFileSync(out, JSON.stringify({ recorded: new Date().toISOString(), before, after, seq, transcript }, null, 2))
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const pretty = (t) => { const v = json(t); return v === undefined ? t : JSON.stringify(v, null, 2) }
  const steps = transcript.map((t, i) => `<li><h2>${i + 1}. <code>${t.tool}</code></h2><p>${esc(t.why)}</p>
<details><summary>Arguments and result${t.isError ? " (error)" : ""}</summary><pre>${esc(JSON.stringify(t.args, null, 2))}</pre><pre>${esc(pretty(t.text))}</pre></details></li>`).join("\n")
  writeFileSync(new URL("./session.html", import.meta.url), `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>122 Agent drives the app</title>
<style>
body{margin:0;background:#10120e;color:#f4f0e6;font:17px/1.5 ui-sans-serif,system-ui,sans-serif}
main{max-width:960px;margin:0 auto;padding:16px} .k{font:12px/1.4 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#d6f25c}
ol{padding-left:0;list-style:none} li{border-top:1px solid #3c4033;padding:8px 0} h2{font-size:18px;margin:0}
code,pre{font:14px/1.4 ui-monospace,monospace} pre{background:#1a1d16;padding:10px;overflow-x:auto;white-space:pre-wrap}
summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:#d6f25c} summary:focus-visible{outline:3px solid #ffe56a;outline-offset:2px}
.muted{color:#cfc8b6}
</style></head><body><main>
<p class="k">Effect UI · DevTools MCP</p>
<h1>Agent drives the app</h1>
<p>A scripted MCP client (<code>agent.mjs</code>) plays the agent. It talks to the DevTools server (<code>effect-ui-devtools --dispatch</code>) over MCP while the todo app is open in a browser. It reads state, sends messages, waits for the Commands, explains a chain, and paints the page at an old entry. It is a script, not a language model: it shows the tools, not judgement.</p>
<p class="muted">Recorded ${esc(new Date().toISOString())}. Model before: ${before.result.model.todos.length} todos. Model after: ${after.result.model.todos.length} todos, version ${after.result.model.version}, saved ${after.result.model.savedVersion}.</p>
<ol>
${steps}
</ol>
</main></body></html>
`)
  console.log(`agent: ${transcript.length} tool calls, first Submitted = #${seq}, wrote session.json and session.html`)
}
