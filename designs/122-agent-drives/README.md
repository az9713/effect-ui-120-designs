Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 122 Agent drives the app

A new design, not in `plan.md`. The audit (section 9, item 6) asked for a recorded session in which an agent uses the DevTools MCP tools (`get_state`, `show_entry`, `dispatch`).

- The app is the 084 todo list, mounted with `DevTools.layer({ server: "http://127.0.0.1:4774" })`, so its log streams to a local DevTools server.
- `agent.mjs` is a scripted MCP client. It plays the agent: it is a fixed script, not a language model. It makes 11 tool calls: `list_sessions`, `list_instances`, `get_message_schema`, `get_state`, `dispatch` (5 messages: add "Buy milk", add "Write README", tick the first), `wait` (the queued `SaveTodos` runs), `get_state` again, `list_entries`, `get_chain`, `show_entry` and `resume`.
- The recorded result is `session.html` (and the raw `session.json`). Before: 0 todos. After: 2 todos, version 3, all 3 saves done. `get_chain` of entry #6 shows: source `Dispatch`, `Submitted`, the issued `todo/SaveTodos` with its args, and its start.
- During `show_entry` the page was checked in Chrome: the live root was hidden, and the painted copy showed 1 todo and "Saving change 1…", the state at entry #6.

To record again:

```bash
npx effect-ui-devtools --port 4774 --dispatch
npm run build
python -m http.server 8774
# open http://localhost:8774/designs/122-agent-drives/dist/index.html, then:
node designs/122-agent-drives/agent.mjs
```

The server listens on loopback only, and `--dispatch` lets any local process send messages to the open page. Stop it after the recording.

axe WCAG 2 A/AA on `session.html` with every step open: 0 violations.

Rough agent time: 25 minutes. Line count: 128, from `wc -l` of agent.mjs (107) and main.ts (21).
