Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 032 Hotel calendar

RangeCalendar for a stay at Sample Inn. Unavailable nights stay marked, and arrow, Home, End, and Page Up/Down move to the next free day inside 1 Jun 2026 to 31 Aug 2026. Check-out may fall on a blocked day when that night is not part of the stay. A stay that includes a blocked night, or a check-out that is not after check-in, is rejected in the status line.

```bash
npm run build
```

Open `designs/032-hotel-calendar/dist/index.html`.

Rough agent time: 18 minutes. Line count: 316, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
