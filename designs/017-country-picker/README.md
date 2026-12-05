Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 017 Country picker

Combobox over 200 placeholder countries. Arrows, Enter, and Esc. Flags are CSS. The input is a combobox and the popup is a listbox. The first Esc closes the list. With nothing selected it keeps the typed text. After a country is selected, Esc restores that name and closes. Tab closes it too. Clear empties it.

```bash
npm run build
```

Open `designs/017-country-picker/dist/index.html`.

Rough agent time: 12 minutes. Line count: 195, from `wc -l` of the `.ts` and `.css` files in this folder, excluding `dist/`, `*.cases.ts`, `*.test.ts`, and `capture.ts`.
