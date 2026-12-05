Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 073 Upload lanes

Three Command modes on one fake burst: concurrent, switch, and queue. Nothing is uploaded.

Running, Cancelled and Done come from the runtime, not from `update`. Each job publishes its start to a `JobEvents` service, and its `Effect.onInterrupt` finalizer publishes the time it was stopped. A Subscription turns those events into Messages, because an interrupted Command sends no Message of its own. "Cancelled before start" is a queued job that the user cancelled before its body ran. "Add a file" works on a busy lane, so you can make switch mode interrupt a running job. The DevTools inspector shows the same runs in its Command log.

Ablation check: with every mode set to `"concurrent"`, the Switch lane ends "3 done" instead of "2 cancelled, 1 done".

```bash
npm run build
```

Open `designs/073-upload-lanes/dist/index.html`.

Rough agent time: 18 minutes. Line count: 258, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
