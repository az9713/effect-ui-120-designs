Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 084 Time-travel todo

A todo list for the DevTools time travel. The audit (section 9, item 5) asked to keep it and to add Commands, so the causal chain is not empty, as it was in #83.

- Every change (add, tick, remove, clear done) issues `SaveTodos`: a `Command.Service` in `queue` mode that waits 350 ms and writes the list to `localStorage`. A reload restores the list.
- The status line reads from the Model: "Saving change N…" until the `SavedTodos` result for that version arrives.
- In the inspector, select a `Submitted` entry. Its causal chain shows: the "submit" event, `Submitted`, "Issued todo/SaveTodos" with its args, "Started", "Result SavedTodos", and "Ended after … ms".
- Press **Time travel** on any entry. The inspector hides the live root and paints a copy from the Model at that entry. Drag the slider to move through the entries. **Resume** shows the live page again.

Checked in Chrome: 3 adds and 1 tick gave entries #1–#21; the chain of #7 `Submitted` showed the queued save started at #13, its result at #14 and its end at #15 (657 ms after issue, because the save waited in the queue); Time travel at #7 painted 2 todos and "Saving change 2…" while the live root (3 todos) was hidden; reload restored 3 todos; axe WCAG 2 A/AA on the page, 0 violations. Not scanned: the inspector iframe.

```bash
npm run build
```

Open `designs/084-time-travel-todo/dist/index.html`.

Rough agent time: 15 minutes. Line count: 171, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/` and `*.test.ts`.
