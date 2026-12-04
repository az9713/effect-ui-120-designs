Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.

# 079 Launch page

HtmlServerVite prerenders the page and HtmlHydrate takes over. The sentence is in the HTML with JavaScript off. After hydration the counter is live. The document title comes from the component head.

```bash
npm run build
```

Open `designs/079-launch-page/dist/index.html`.

Rough agent time: 20 minutes. TypeScript and CSS in this folder: 94 lines, not counting the library or the built file.
