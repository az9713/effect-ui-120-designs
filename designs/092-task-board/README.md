Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 092 Task board

OpenTUI board. Add a task, select one, and scroll. Tab moves focus. Needs Bun 1.3.14 or newer.

```bash
bun designs/092-task-board/main.ts
bun designs/092-task-board/capture.ts
```

`capture.ts` writes `player.html` from frames at 80×24 and 120×40. `npm run terminals` launches this entry headless and exits.

Rough agent time: 18 minutes. Line count: 119, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
