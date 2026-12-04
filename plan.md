# Effect UI: a plan for 120 designs

Plan only. Nothing installed, built or run. Facts verified Dec 4, 2026. The same content, with filters and inline sketches, is in `effect-ui-100-designs-plan.html` next to this file (the filename is kept so links do not break; the plan is 120 designs). Hostnames, paths and values in this document are illustrative placeholders.

## 1. Executive summary

**What it is.** ui.effect.website is the launch article for **Effect UI**, a TypeScript frontend framework built on the Effect library and the Elm Architecture. Every Component owns a Model, Messages, a pure `update` and a `view`; side effects are Commands and Subscriptions run by the runtime. It targets web, terminal and native from the same Component model. Sources: [the article](https://ui.effect.website/article.md), [Effect blog post](https://effect.website/blog/effect-ui).

**The reframing (accepted).** It is not an effects library. Its kit is 55 headless, unstyled, accessible modules, plus DevTools, testing harnesses, typed routing, a query cache and server rendering. So the 120 designs show headless behavior, architecture and targets, with all visuals drawn by us.

**New since the first report (verified today).** The source of truth has moved. [`effect@4.2.0`](https://registry.npmjs.org/effect/4.2.0) on npm (MIT, published 2026-12-02 04:38 UTC, which is Dec 1, 8:38 PM PT) exports `effect/ui`, `effect/ui/kit`, `effect/ui/html`, `effect/ui/testing` and `effect/ui/html/testing`. `@effect/ui-devtools`, `@effect/ui-opentui` and `@effect/ui-native` are on npm at 4.2.0. The old repo [Effect-TS/ui](https://github.com/Effect-TS/ui) is **archived** (GitHub API), and the code and 16 examples now live in [Effect-TS/effect](https://github.com/Effect-TS/effect). The article's text that Effect UI "isn't on npm yet" and its pkg.pr.new snapshot install is therefore out of date. That lowers the snapshot risk in the first plan.

| Headline number | Value |
| --- | --- |
| Designs | 120 (chosen by the owner on Dec 4, 2026; the 100 and 94 options were considered and are not the plan) |
| Categories | 18, each with a justification |
| Targets | 7: browser, SSR, DevTools, testing, terminal, native, cross-host |
| Kit modules | 55 per the site; 57 files in the monorepo (adds Sortable and SortableGroup) |
| Pilot | 12 designs across all 7 targets, then 6 batches, each ending in an approval gate |
| Previews | 18 category sketches and 10 headline concept sketches, all inline SVG (sketches, not screenshots) |
| Build route | Cursor cloud agents in one GitHub repo, one pull request per batch; nothing installed on the laptop; a full local copy at the end, only with the owner's go-ahead |
| Effort (estimate) | about 74 to 151 agent-hours with rework (estimate), plus setup |

**Time-travel tool.** Ben Davis's actual statement could not be found in any text source (details in the QA section). The tool that matches the description is **Effect UI DevTools**, and it is useful for QA of state and message flow, not for visual QA. A concrete per-design QA flow is in the QA section.

**How the 120 get built.** Cursor cloud agents write the designs in one GitHub repo, one pull request per batch. Devin owns the cloud-agent runs, Tess tests each pull request, Frank writes specs and sketches and does the visual QA, and nothing merges without the owner's explicit yes. Nothing is built or installed on the laptop. At the end, the owner can clone the repo or download it as a zip, and a copy into a Downloads folder is made only on the owner's go-ahead. Details are in the "How the 120 get built" section. The install spike is **not yet approved**.

**Decisions the owner needs to make** are listed in full at the end. The main ones: approve the spike that installs `effect@4.2.0` and tooling (not yet approved); decide whether native stays in scope given it may not run; and name the GitHub repo and who may merge. Nothing has been installed or built.

## 2. Verified facts and sources

Every row names its source. "Today" is Dec 4, 2026, about 6 AM PT.

| Fact | Value | Source |
| --- | --- | --- |
| Status | Public preview, "still experimental"; the Effect 4 Handbook lists `@effect/ui-devtools` as experimental | [article](https://ui.effect.website/article.md), [handbook](https://eugene1g.github.io/effect-handbook/systems/ui) |
| Maker | Effect-TS org; LICENSE names Effectful Technologies Inc (2023); blog byline Devin Jameson, Core Maintainer (a different person from the Grok Bot named Devin) | [LICENSE](https://raw.githubusercontent.com/Effect-TS/effect/main/LICENSE), [blog](https://effect.website/blog/effect-ui) |
| Install today | `effect@4.2.0` (npm latest) includes the UI subpaths; blog code imports from `effect/ui`, `effect/ui/kit`, `effect/ui/html` | [npm metadata](https://registry.npmjs.org/effect/4.2.0), [blog](https://effect.website/blog/effect-ui) |
| Host packages | `@effect/ui-devtools`, `@effect/ui-opentui`, `@effect/ui-native` at 4.2.0, MIT | [devtools](https://registry.npmjs.org/@effect%2Fui-devtools/4.2.0), [opentui](https://registry.npmjs.org/@effect%2Fui-opentui/4.2.0), [native](https://registry.npmjs.org/@effect%2Fui-native/4.2.0) |
| Where the code is | `packages/effect/src/ui` (core, html, kit, testing), `packages/ui/{devtools,native,opentui}`, `examples/ui` (16 examples) | [repo](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui), [examples](https://github.com/Effect-TS/effect/tree/main/examples/ui) |
| Old repo | Effect-TS/ui: archived true, last push 2026-12-01, 503 stars | [GitHub API](https://api.github.com/repos/Effect-TS/ui) |
| Kit size | Site lists 55 modules (48 headless components, 6 primitives). Monorepo main has 57 module files, including `Sortable` and `SortableGroup`, which the site list does not name. The blog says "over 45 headless UI components" | [article](https://ui.effect.website/article.md), [kit dir](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui/kit) |
| Dependencies | "zero third-party runtime dependencies". Peers: `@opentui/core ^0.9.9` for terminal; `react-native` for native, `>=0.83.0` in package.json but `>=0.88.0` in the README (a discrepancy I could not resolve) | [article](https://ui.effect.website/article.md), [native README](https://github.com/Effect-TS/effect/blob/main/packages/ui/native/README.md) |
| License | MIT, Copyright (c) 2023 Effectful Technologies Inc, in the repo root and in each package. No terms page: ui.effect.website/terms and /license return 404 | [LICENSE](https://raw.githubusercontent.com/Effect-TS/effect/main/LICENSE) |
| Animation stack | None documented. The site bundle has no matches for gsap, framer-motion, three.js or WebGL; its CSS uses plain @keyframes | [bundle](https://ui.effect.website/assets/index-DsA2JX-h.js), [css](https://ui.effect.website/assets/index-DG28ebfI.css) |
| Vendor benchmark | 4.12x vanilla JS time; 52.8 kB compressed; first paint 381 ms (not re-run by me) | [article](https://ui.effect.website/article.md) |

## 3. Targets and support matrix

Status words: **EXAMPLE** means the repo has a runnable example or test for it (I read it; I did not run anything). **DOC ONLY** means a README or docs page describes it but I found no example. **UNVERIFIED** means I found no evidence or the evidence conflicts. Base path for examples: [Effect-TS/effect/examples/ui](https://github.com/Effect-TS/effect/tree/main/examples/ui).

| Target / feature | What the repo shows | Status | Evidence |
| --- | --- | --- | --- |
| Browser DOM (CSR) | `BrowserHost.mount`, 12 browser examples (counter, counters, auth, canvas-art, file-preview, interrupting-commands, routing, snake, virtual-list, web-components, domains, launch). The launch site itself runs it | EXAMPLE | [examples README](https://raw.githubusercontent.com/Effect-TS/effect/main/examples/ui/README.md) |
| Kit components outside the DOM | 49 of the 55 kit modules import `ui/html` directly (I grepped each source file); the other 6 (AlertDialog, ContextMenu, Dismissal, Positioning, Swipe, VirtualKeyboard) were not read in full. The terminal and native hosts have their own vocabularies. So kit modules are web only | DOC ONLY | [kit sources](https://github.com/Effect-TS/ui/tree/main/packages/ui-kit/src) |
| SSR and prerender | `HtmlServerVite` renders in `vite dev` and prerenders in `vite build`; `HtmlServerHttp.layerHttp` serves pages next to a JSON API. Examples: launch (prerendered), domains (server-rendered with a shared HttpApi) | EXAMPLE | [ai-docs 40](https://raw.githubusercontent.com/Effect-TS/ui/main/ai-docs/src/10_ui/40_server-rendering.ts) |
| Hydration | `HtmlHydrate.hydrate` adopts server state, Models, query results and DOM; known limits are listed in LLMS.md (for example typed input before hydration can be lost) | DOC ONLY | [ai-docs 45](https://raw.githubusercontent.com/Effect-TS/ui/main/ai-docs/src/10_ui/45_hydration.ts) |
| SSR HTML streaming | No streaming of HTML was found. Only `Query.StreamService` values are shipped as a first element and continued on the client | UNVERIFIED | [LLMS.md](https://raw.githubusercontent.com/Effect-TS/ui/main/LLMS.md) |
| Terminal: @effect/ui-opentui | Vocabulary of 19 elements, global key and paste subscriptions, ref commands and clipboard, `RouterStack`. Examples: snake-tui, routing-tui. Runtime: Node 26.4+ with `--experimental-ffi`, or Bun 1.3.14+. This box has Bun 1.4.4 (meets it) and Node 24.22.1 (does not) | EXAMPLE | [opentui README](https://github.com/Effect-TS/effect/blob/main/packages/ui/opentui/README.md) |
| Terminal frame capture | `OpenTuiTest.mount` and `captureFrame` render character frames for assertions; also `OpenTuiPlay` (no native dependencies) | DOC ONLY | [ai-docs 60](https://raw.githubusercontent.com/Effect-TS/ui/main/ai-docs/src/10_ui/60_opentui.ts) |
| Native: @effect/ui-native | React Native views through Fabric without React, in Expo or any New Architecture app with Hermes. Examples: native (Expo, iOS and Android), native-macos (react-native-macos 0.83). The macOS README lists what is "not expected to work yet": deep link, hover, key events, right click, focus rings, W3C pointer events. Needs a device toolchain; this box has no Java or adb | EXAMPLE | [native README](https://github.com/Effect-TS/effect/blob/main/packages/ui/native/README.md), [macOS example](https://raw.githubusercontent.com/Effect-TS/ui/main/examples/native-macos/README.md) |
| Native running on this box | Not feasible here without an Android SDK, JDK or Xcode. Whether iOS or Android screenshots can be produced in our environment is not verified | UNVERIFIED | [native example](https://raw.githubusercontent.com/Effect-TS/ui/main/examples/native/README.md) |
| DevTools overlay and time travel | Timeline, instance tree, causal chain, Model diff, Pick, Noise control, Time travel; used by snake, interrupting-commands and the launch site. A Playwright check, `check-devtools`, exists for interrupting-commands | EXAMPLE | [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md) |
| DevTools MCP server | Local Streamable HTTP server on 127.0.0.1:4774 with 16 tools (listed in the QA section); loopback only, no token; `dispatch` is off by default | DOC ONLY | [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md) |
| WebMCP in the browser | Registers the same tools through `document.modelContext` when the browser exposes it. The README labels it experimental. I could not check whether this box's Chrome exposes it | UNVERIFIED | [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md) |
| DevTools for terminal | `DevToolsHeadless.layer` streams logs to the browser inspector served by `effect-ui-devtools`; read-only, no time travel, no dispatch. snake-tui uses it | EXAMPLE | [snake-tui package.json](https://raw.githubusercontent.com/Effect-TS/ui/main/examples/snake-tui/package.json) |
| DevTools for native | README: `DevToolsHeadless.layer({ host: "native" })` in a development build, with `NativeApp.register` installing WebSocket. No example uses it | DOC ONLY | [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md) |
| Testing: Story, Scene, Play | Story sends Messages to update; Scene drives the view; Play runs a whole flow with TestClock. Examples: counter story test, interrupting-commands scene and story, auth play test. Runs in Node with Vitest (SSR tests need happy-dom) | EXAMPLE | [article](https://ui.effect.website/article.md) |
| Cases and the workbench | A `Case` is one named state of a Component, usable as a test (`Play.fromCase`) and in the browser through `BrowserCase.mount` or the workbench page of `DevToolsVite.plugin`. `examples/ui/counter` has `Counter.cases.ts`. The README does not describe the workbench; the source and a docstring do | DOC ONLY | [Case.ts](https://raw.githubusercontent.com/Effect-TS/effect/main/packages/effect/src/ui/testing/Case.ts), [workbench.ts](https://raw.githubusercontent.com/Effect-TS/ui/main/packages/ui-devtools/src/internal/workbench.ts) |
| Typed routing | `Route`, `Router`, `BrowserRouter`, `Router.static`, `Router.memory`, `RouterStack`, `NativeRouter`. Examples: routing, auth, routing-tui, native | EXAMPLE | [examples README](https://raw.githubusercontent.com/Effect-TS/effect/main/examples/ui/README.md) |
| Queries | Cache, polling, refetch on focus and reconnect, load more, invalidation, optimistic updates, prefetch on link hover, `StreamService`. Example: routing | EXAMPLE | [article](https://ui.effect.website/article.md) |
| Component.lazy | Loads a Component from its own chunk. Example: routing (lazy pages) | EXAMPLE | [examples README](https://raw.githubusercontent.com/Effect-TS/effect/main/examples/ui/README.md) |
| Command overlap modes | `concurrent`, `switch`, `queue`. Examples: interrupting-commands, file-preview (switch mode) | EXAMPLE | [examples README](https://raw.githubusercontent.com/Effect-TS/effect/main/examples/ui/README.md) |
| Custom elements | `Html.customElement` consumes Web Components (example: web-components); `BrowserHost.defineElement` publishes one | EXAMPLE | [article](https://ui.effect.website/article.md) |
| Markdown and View Transitions | `MarkdownVite` with component islands; `$.viewTransition` for the View Transitions API | DOC ONLY | [LLMS.md](https://raw.githubusercontent.com/Effect-TS/ui/main/LLMS.md) |

Summary: **12 rows have an example**, **7 are documentation only**, **3 are unverified** (SSR streaming, native running on this box, WebMCP). Nothing was run, so "example exists" never means "works on this box".

**How each target's designs are delivered and viewed.** The gallery itself is HTML, so non-web targets need an HTML stand-in plus the runnable source.

| Target | Delivered as | Viewed as | Feasibility |
| --- | --- | --- | --- |
| Browser | One standalone HTML per design | Opens in any browser, offline | Likely. Chrome is on the box; spike proves the single-file build |
| SSR | Prerendered static HTML from `vite build`, plus source and a recorded request and response transcript for the live-server variant | Open the static file; a transcript page for the server flow | Static file likely; hydration from file:// is unverified; a live server cannot ship as one file |
| DevTools | One HTML with `DevTools.layer` in a QA build, plus recorded screenshots of the panel | Overlay opens in the page | Likely; the overlay is an iframe (per PR 606), so inline delivery needs the spike |
| Testing | A static HTML report built from a test run: steps, assertions, source | Report page | Requires running Vitest after install approval |
| Terminal | JSON frames from `OpenTuiTest.captureFrame` rendered by a small inline HTML player, plus the runnable source and a recorded asciicast-style replay | HTML terminal player; the real app needs Bun or Node 26.4+ | Likely on Bun 1.4.4; unverified until the spike |
| Native | Screenshots or screen recordings from an emulator or device, plus source and a Scene test transcript | Image or video in the gallery | Not feasible on the box as is; needs a device toolchain or the owner's hardware |
| Cross-host | Web HTML plus terminal capture side by side | Both in one gallery card | Follows web and terminal |

## 4. Categories and why each exists

The total is 120, the plan the owner chose on Dec 4, 2026. Browser categories total 78 and the other targets 42. The 100-design and 94-design options were considered and rejected. The 120 plan adds 8 designs across categories A to H, 6 terminal and 6 native designs. Native stays flagged: it is the last batch and is gated on the spike.

| Cat | Name | Target | Earlier (100) | Plan (120) | Change |
| --- | --- | --- | --- | --- | --- |
| A | Overlays and layers | Browser DOM | 8 | 9 | +1 |
| B | Menus and navigation | Browser DOM | 6 | 7 | +1 |
| C | Selection and search | Browser DOM | 6 | 7 | +1 |
| D | Form controls and validation | Browser DOM | 7 | 8 | +1 |
| E | Dates, numbers and codes | Browser DOM | 7 | 8 | +1 |
| F | Disclosure and feedback | Browser DOM | 5 | 6 | +1 |
| G | Gesture, drag and scroll | Browser DOM | 5 | 6 | +1 |
| H | Virtualization | Browser DOM | 6 | 7 | +1 |
| I | Accessibility, i18n and layers | Browser DOM | 4 | 4 | 0 |
| J | Canvas, SVG, input and transitions | Browser DOM | 5 | 5 | 0 |
| K | Routing, URL state and documents | Browser DOM | 5 | 5 | 0 |
| L | Architecture and concurrency | Browser DOM | 6 | 6 | 0 |
| M | SSR and hydration | SSR / prerender | 4 | 4 | 0 |
| N | DevTools and time travel | DevTools | 4 | 4 | 0 |
| O | Testing as a showcase | Testing | 5 | 5 | 0 |
| P | Terminal apps | Terminal (OpenTUI) | 8 | 14 | +6 |
| Q | Native screens | Native (React Native) | 6 | 12 | +6 |
| R | Cross-host components | Cross-host (web + terminal) | 3 | 3 | 0 |
|  | Total |  | 100 | 120 | +20 |

| Cat | Name | Target | Designs |
| --- | --- | --- | --- |
| A | Overlays and layers | Browser DOM | 9 |
| B | Menus and navigation | Browser DOM | 7 |
| C | Selection and search | Browser DOM | 7 |
| D | Form controls and validation | Browser DOM | 8 |
| E | Dates, numbers and codes | Browser DOM | 8 |
| F | Disclosure and feedback | Browser DOM | 6 |
| G | Gesture, drag and scroll | Browser DOM | 6 |
| H | Virtualization | Browser DOM | 7 |
| I | Accessibility, i18n and layers | Browser DOM | 4 |
| J | Canvas, SVG, input and transitions | Browser DOM | 5 |
| K | Routing, URL state and documents | Browser DOM | 5 |
| L | Architecture and concurrency | Browser DOM | 6 |
| M | SSR and hydration | SSR / prerender | 4 |
| N | DevTools and time travel | DevTools | 4 |
| O | Testing as a showcase | Testing | 5 |
| P | Terminal apps | Terminal (OpenTUI) | 14 |
| Q | Native screens | Native (React Native) | 12 |
| R | Cross-host components | Cross-host (web + terminal) | 3 |

### A. Overlays and layers (Browser DOM, 9 designs)

- **Why it exists:** Popups are where accessibility bugs concentrate: focus return, outside press, stacking, scroll locking. A headless kit proves itself here first, and these are the designs people notice.
- **Strengths and modules shown (verified):** Dialog, AlertDialog, Drawer (snap points, nesting, swipe areas), DrawerProvider, Popover (several triggers, animated viewport), Tooltip with TooltipProvider, PreviewCard. Popups render in the top layer by default, and topLayer: false renders them in place.
- **Why this count:** 9 modules are relevant (Dialog, AlertDialog, Drawer, DrawerProvider, Popover, Tooltip, PreviewCard, Dismissal, Positioning). Nine designs: eight give each product-facing module its own context, and the ninth shows Dialog in a media setting. Dialog's three modes, Dismissal and Positioning stay as labs in category I. Only one is added (was 8) because the module list is short, and more would repeat a module.

### B. Menus and navigation (Browser DOM, 7 designs)

- **Why it exists:** Menus carry the densest keyboard contracts in any UI: roving focus, typeahead, submenus, hover switching between open menus. They also look different in every product, which is what a headless kit should show.
- **Strengths and modules shown (verified):** Menu (checkbox and radio items, filter input, submenus), ContextMenu (right click, long press on touch), Menubar, NavigationMenu, NavigationLinks, Toolbar (one tab stop), and the ListNavigation primitive.
- **Why this count:** 6 modules, one design each, plus one more (was 6): ContextMenu on touch (long press) gets its own design because touch is where it differs from the pointer case. Menu variants (checkbox items, radio items, filter input) stay as states inside the Menu design. Tabs live in category F.

### C. Selection and search (Browser DOM, 7 designs)

- **Why it exists:** Filterable lists are the most reused complex widget in product UI, and the hardest to make accessible. Six distinct variants are documented, which justifies breadth.
- **Strengths and modules shown (verified):** Combobox (single or multiple selection, chips, grids, an input inside the popup, inline lists), Autocomplete (inline completion), Select (popup laid over the trigger), Typeahead primitive.
- **Why this count:** 4 modules but 7 documented variants: single, multi with chips, grid, inline completion, overlay Select, prefix typeahead, and a Combobox with its input inside the popup (added; was 6). One design each. More would repeat a variant.

### D. Form controls and validation (Browser DOM, 8 designs)

- **Why it exists:** Forms are daily UI. The point is to show state, validity and grouping, not just styling, and to show that the controls submit with plain native forms.
- **Strengths and modules shown (verified):** Checkbox, CheckboxGroup (parent checkbox), RadioGroup (animated indicators), Switch, Toggle, ToggleGroup, Slider (range), Input, Field (validity, touched, focused), Fieldset (disables every field), Form (focuses first invalid control), Button (focusable while disabled), and the core Validation module.
- **Why this count:** 12 modules compress to 8 designs (was 7). Leaf controls still read better combined (Checkbox with CheckboxGroup, Toggle with ToggleGroup), and the added design shows RadioGroup inside a Form with Validation, a path the other seven do not exercise.

### E. Dates, numbers and codes (Browser DOM, 8 designs)

- **Why it exists:** The site says the kit goes beyond Base UI with the date family and FileDrop. Locale-aware inputs are where headless kits usually stop, so this is a real differentiator to show.
- **Strengths and modules shown (verified):** Calendar (min/max, unavailable days, RTL, multi-month), RangeCalendar (two-press range with preview), DateField (locale or ISO), DatePicker, TimeField, NumberField (press-and-hold steppers, drag area, locale), OTPField (paste and autofill), FileDrop (accept, multiple, maxSize, Rejected).
- **Why this count:** 8 modules. DatePicker is folded into the RangeCalendar design. One design is added (was 7) for the multi-month Calendar, a documented option the others do not show. More than four date designs would repeat the shared model.

### F. Disclosure and feedback (Browser DOM, 6 designs)

- **Why it exists:** Tabs, accordions and toasts are on every page and exercise animation hooks: published CSS variables, panel transitions, timeouts.
- **Strengths and modules shown (verified):** Tabs (indicator placed with CSS variables, panel transitions), Accordion, Collapsible (size CSS variables, keepMounted: "css"), Toast and Toaster, Progress, Meter.
- **Why this count:** 9 modules (Tabs, Accordion, Collapsible, Toast, Toaster, Progress, Meter, Avatar, Separator). Avatar and Separator are leaf elements that appear inside other designs. Six designs (was 5): the added one pairs Progress with Collapsible for an onboarding tracker, which shows a task that updates a panel.

### G. Gesture, drag and scroll (Browser DOM, 6 designs)

- **Why it exists:** Pointer and touch behavior is the area where a headless library is most likely to be questioned. Five designs test drag, swipe, custom scrollbars and the software keyboard.
- **Strengths and modules shown (verified):** SortableList (pointer drag, handle reorder, live-region announcements), Swipe primitive (CSS variables), ScrollArea (custom scrollbars, edge-fade CSS variables), VirtualKeyboard primitive, Drawer swipe areas.
- **Why this count:** 4 modules plus Drawer swipe areas. One design per behavior; the added one (was 5) is the handle-reorder variant of SortableList. Touch-only behaviors (Swipe, VirtualKeyboard) are only partly testable in desktop headless Chrome, which keeps the count low.

### H. Virtualization (Browser DOM, 7 designs)

- **Why it exists:** Large data is the strongest practical claim: VirtualList and VirtualGrid are not in Base UI. The vendor benchmark shows Effect UI at 181 ms to create 10,000 rows versus 422 ms for React (site table), so it matters to show it at scale.
- **Strengths and modules shown (verified):** VirtualList (measured sizes, horizontal, grids with CSS lanes, scroll to index, page or container scrolling, reserveStart, setSize), VirtualGrid (rows and columns, header, RTL).
- **Why this count:** 2 modules but 12 documented demo pages in the repo (header, shell, paged, fixed, chat, progress, table, absolute, grid, horizontal, sheet, big). Seven product contexts (was 6), the added one built on the table page; the remaining demo pages are variations of these.

### I. Accessibility, i18n and layers (Browser DOM, 4 designs)

- **Why it exists:** Accessibility is built into every design, so this category isolates the contracts as labs where a reviewer can poke at them: layer stacking, direction, placement.
- **Strengths and modules shown (verified):** Dialog modes (modal, focus trap, non-modal, topLayer: false), DirectionProvider with Calendar and Menu, Dismissal (a layer stack for a custom widget), Positioning.place and TrackPosition, ListNavigation.
- **Why this count:** 5 relevant modules and primitives. Four labs, because the same contracts are already exercised inside categories A to H.

### J. Canvas, SVG, input and transitions (Browser DOM, 5 designs)

- **Why it exists:** Shows that Effect UI is not only widgets: it also drives canvas, SVG, files, keyboard and the View Transitions API through the same Message loop.
- **Strengths and modules shown (verified):** Canvas and HtmlSubscription (canvas-art example), HtmlKeyboard, HtmlFiles and HtmlImages (file-preview example), $.viewTransition (docs), drawing with SVG (docs).
- **Why this count:** 5 features with 3 repo examples (canvas-art, snake, file-preview) and 2 docs-only features. Five keeps the docs-only ones to a minority.

### K. Routing, URL state and documents (Browser DOM, 5 designs)

- **Why it exists:** Real apps need routing, lazy code, documents and interop with other components. These are framework strengths that widget libraries lack.
- **Strengths and modules shown (verified):** Typed Route and Router with BrowserRouter, Router.patchSearch for URL state, guarded routes (auth example), Component.lazy, Markdown with component islands, Html.customElement for third-party Web Components.
- **Why this count:** 6 mechanisms with 3 repo examples (auth, routing, web-components). Five designs; Head and title templates are folded into the routing designs.

### L. Architecture and concurrency (Browser DOM, 6 designs)

- **Why it exists:** This is the framework's thesis: explicit Messages, side effects as values, structured concurrency. Visualising it is the clearest way to show why it differs from React or Vue.
- **Strengths and modules shown (verified):** Command overlap modes (concurrent, switch, queue), Query (polling, refetch on focus and reconnect, load more, optimistic updates, prefetch on link hover), Query.InfiniteService, Query.StreamService, Providers, per-Component isolation.
- **Why this count:** One design per distinct mechanism: overlap modes, cached search, infinite feed, stream, Provider, failure isolation. That is 6; further Query options (polling, optimistic) appear as states inside them.

### M. SSR and hydration (SSR / prerender, 4 designs)

- **Why it exists:** Server rendering is a headline feature, and the launch site itself is prerendered with it. It is a different target with different delivery rules, so it gets its own category.
- **Strengths and modules shown (verified):** HtmlServerVite (render in vite dev, prerender in vite build), HtmlServerHttp (layerHttp next to a JSON API), HtmlServer.renderToHtml, HtmlHydrate, query results shipped to the client, Component.provide with server: false.
- **Why this count:** 2 repo examples (launch, domains) and 3 docs pages. Four designs, because a live SSR server cannot be delivered as a standalone file: only prerendered output can, which limits what is worth building. No HTML streaming was found, so none is planned.

### N. DevTools and time travel (DevTools, 4 designs)

- **Why it exists:** The owner asked about a time-travel dev tool. The designs here are apps built to be inspected, so the gallery shows the tool itself, not only the apps it can inspect.
- **Strengths and modules shown (verified):** DevTools.layer overlay: Timeline, Cause and effect, Element picker, Noise control, Time travel; instance tree; Model diff.
- **Why this count:** The site lists 6 DevTools features; MCP and WebMCP are agent-facing and are covered in the QA section instead. Four designs, one each for Timeline, Time travel, Pick and Noise control.

### O. Testing as a showcase (Testing, 5 designs)

- **Why it exists:** Testing is a first-class part of the framework: Play tests run whole flows without a browser. A test run is output, not a screen, so each design is a rendered report page that sits next to its source.
- **Strengths and modules shown (verified):** Story (send Messages to update), Scene (drive the view with roles and names), Play (full flow with TestClock and real Commands), ssr test (render on server, hydrate), OpenTuiPlay, TestDevice.
- **Why this count:** 3 core test kinds plus 3 host variants. Five designs because reports are low in visual variety; more would look alike.

### P. Terminal apps (Terminal (OpenTUI), 14 designs)

- **Why it exists:** Terminal UIs are an explicit target that web-component libraries do not have, and two examples exist in the repo.
- **Strengths and modules shown (verified):** OpenTUI vocabulary (19 elements: box, scrollbox, lineNumber, text, span, b, i, u, a, br, input, textarea, select, tabSelect, slider, code, diff, markdown, asciiFont), OpenTuiSubscription (onKeyPress, shortcuts, onPaste, onResize), OpenTuiCommand (focus, scrollTo, measure, clipboard, quit), RouterStack with Back, DevToolsHeadless.
- **Why this count:** The 8 original designs leave gaps in the verified vocabulary: the `a`, `br` and `span` elements, the `onResize` subscription, the `focus`, `measure` and `quit` commands, and the headless inspector. Six designs (was 8, now 14) fill exactly those gaps, one each. It stops at 14 because kit components do not apply to the terminal, and the runtime needs Node 26.4+ with --experimental-ffi or Bun 1.3.14+.

### Q. Native screens (Native (React Native), 12 designs)

- **Why it exists:** A native target exists and is the most ambitious claim: React Native views through Fabric without React. It is also the least verifiable here, so it is the last batch and it is gated on a spike result.
- **Strengths and modules shown (verified):** Native vocabulary (view, text, scroll, input), the native kit (Stack, StackTransition, StackSwipe, Link, Drawer, Modal, SafeArea, Pressable, Pan, Animation, LayoutAnimation, RefreshControl, KeyboardAvoidingView, device APIs), NativeRouter, TestDevice.
- **Why this count:** The native kit has about 30 source modules and 2 repo examples. The 6 original designs sample navigation, gestures, containers and device APIs. Six more (now 12) cover the modules left out: Link, LayoutAnimation, KeyboardAvoidingView, Pan with row animation, SafeArea with Modal, and TestDevice. Doubling is only justified if the spike shows native runs, which is why Batch 6 is gated.
- **Risk flags:** Risk flags, all still open. (1) The native README and two examples exist in the repo, but nothing was run, so whether it runs is unverified. (2) The react-native peer is `>=0.83.0` in package.json and `>=0.88.0` in the README. (3) Native may not run in our environment: the box has no JDK, Android SDK or Xcode, and whether a cloud VM can run an iOS or Android simulator is unverified. (4) The macOS port lists features that do not work yet. (5) DevTools for native is documentation only.

### R. Cross-host components (Cross-host (web + terminal), 3 designs)

- **Why it exists:** One logic module rendered on web and terminal is the strongest architecture claim and is documented with a worked example.
- **Strengths and modules shown (verified):** Component.define, host-free logic with host-specific views, messages named by intent rather than gesture, Story tests on the shared logic; snake and snake-tui share SnakeGameLogic.
- **Why this count:** 1 docs page (Sharing a component across hosts) and 1 shared-logic example pair. Three designs, each delivered as a web page plus a terminal capture.

## 5. The 120 concepts

Format: number, name, description, category, target, module or feature shown. Pilot designs are marked (pilot).

| # | Name | Description | Category | Target | Module or feature |
| --- | --- | --- | --- | --- | --- |
| 1 (pilot) | Palette for a design tool | Command palette that filters actions as you type and returns focus on close. | A | Browser DOM | Dialog; Autocomplete |
| 2 | Delete a cloud workspace | Confirmation that ignores outside clicks and demands an explicit answer. | A | Browser DOM | AlertDialog |
| 3 | Share menu in a doc editor | One popover that moves between several toolbar triggers with an animated size. | A | Browser DOM | Popover |
| 4 | Chart tooltips | Neighbouring tooltips open without delay once one is open. | A | Browser DOM | Tooltip; TooltipProvider |
| 5 | Now-playing sheet | Music player sheet with snap heights and a swipe to dismiss. | A | Browser DOM | Drawer |
| 6 | Smart-home settings | Settings drawer that opens a nested sub-drawer. | A | Browser DOM | Drawer |
| 7 | Checkout sheet | Page behind the sheet recedes as in a native sheet. | A | Browser DOM | DrawerProvider; Drawer |
| 8 | Wiki link previews | Hover cards where the pointer can cross diagonally from link to card. | A | Browser DOM | PreviewCard |
| 9 | Photo lightbox | Full-screen image viewer that traps focus and restores it on close. | A | Browser DOM | Dialog |
| 10 | Editor menubar | Desktop style File, Edit, View bar with hover switching between open menus. | B | Browser DOM | Menubar |
| 11 | Canvas right-click menu | Context menu with submenus on a whiteboard. | B | Browser DOM | ContextMenu |
| 12 | View options menu | Menu with checkbox items, radio items and a filter input. | B | Browser DOM | Menu |
| 13 | Product mega menu | Triggers open panels of links inside one shared popup. | B | Browser DOM | NavigationMenu |
| 14 | Docs sidebar | Current-page marker with arrow-key movement between links. | B | Browser DOM | NavigationLinks |
| 15 | Rich text toolbar | One tab stop across buttons, toggles and a select. | B | Browser DOM | Toolbar; ToggleGroup |
| 16 | Mail list long-press menu | Touch long press opens the menu a right click opens on desktop. | B | Browser DOM | ContextMenu |
| 17 (pilot) | Shipping country picker | Type to filter, with labels drawn in CSS. | C | Browser DOM | Combobox |
| 18 | CMS tag chips | Multi-select with removable chips. | C | Browser DOM | Combobox |
| 19 | Emoji grid picker | Two-dimensional keyboard navigation in a chat composer. | C | Browser DOM | Combobox |
| 20 | Browser address bar | Inline gray completion as you type. | C | Browser DOM | Autocomplete |
| 21 | Wallet currency select | Popup laid over the trigger with the selected option on its text. | C | Browser DOM | Select |
| 22 | File browser jump list | Letter keys jump, repeated letters cycle. | C | Browser DOM | Typeahead |
| 23 | Timezone picker with search | Search box lives inside the popup instead of the trigger. | C | Browser DOM | Combobox |
| 24 | Admin permissions matrix | A parent checkbox ticks or unticks every child. | D | Browser DOM | CheckboxGroup; Checkbox |
| 25 | Plan picker cards | Radio cards with an animated indicator. | D | Browser DOM | RadioGroup |
| 26 | Notification switchboard | Grouped on/off settings. | D | Browser DOM | Switch |
| 27 | Analytics view switcher | Segmented control in single and multi modes. | D | Browser DOM | ToggleGroup; Toggle |
| 28 | Listings price range | Two-thumb slider built on native range inputs. | D | Browser DOM | Slider |
| 29 | Sign-up validity gallery | Label, description, error, touched and focused states. | D | Browser DOM | Field; Input; Validation |
| 30 | Checkout form | Submit focuses the first invalid field; a fieldset disables everything at once. | D | Browser DOM | Form; Fieldset; Button |
| 31 | Survey with required choices | Radio groups inside a form that reports the first missing answer. | D | Browser DOM | RadioGroup; Form; Validation |
| 32 (pilot) | Hotel booking calendar | Min and max bounds with unavailable days. | E | Browser DOM | Calendar |
| 33 | Trip range picker | Two presses select a range, with a live preview. | E | Browser DOM | RangeCalendar; DatePicker |
| 34 | Tax form dates | The same date typed in a locale format or as ISO. | E | Browser DOM | DateField |
| 35 | Clinic appointment time | Segmented time entry. | E | Browser DOM | TimeField |
| 36 | Shop quantity stepper | Press and hold to repeat, with a drag area. | E | Browser DOM | NumberField |
| 37 | Bank code entry | Six cells with auto-advance, paste and autofill. | E | Browser DOM | OTPField |
| 38 | Receipt dropzone | Rejects wrong types and oversize files with reasons. | E | Browser DOM | FileDrop |
| 39 | Event schedule calendar | Two months side by side with month-to-month keyboard movement. | E | Browser DOM | Calendar |
| 40 | Trading dashboard tabs | Underline glides between tabs using CSS variables. | F | Browser DOM | Tabs |
| 41 | Support FAQ | One panel open at a time. | F | Browser DOM | Accordion |
| 42 | Release notes | Panels that animate to their measured height. | F | Browser DOM | Collapsible |
| 43 | Deploy notifications | Toast stack, some posted from a Command outside the view. | F | Browser DOM | Toast; Toaster |
| 44 | Storage and upload | Meter against a known range, progress against a task. | F | Browser DOM | Meter; Progress |
| 45 | Onboarding progress tracker | A progress bar that advances as checklist panels are completed. | F | Browser DOM | Progress; Collapsible |
| 46 | Kanban board | Drag to reorder with live-region announcements. | G | Browser DOM | SortableList |
| 47 | Notification shelf | Swipe banners away using CSS variables. | G | Browser DOM | Swipe |
| 48 | Log pane scrollbars | Custom scrollbars with edge fade on native scrolling. | G | Browser DOM | ScrollArea |
| 49 | Chat composer | Bottom bar that stays above the software keyboard. | G | Browser DOM | VirtualKeyboard |
| 50 | Mobile side nav | Swipe from the screen edge to open a drawer. | G | Browser DOM | Drawer; Swipe |
| 51 | Playlist with drag handles | Reorder only from a handle, with a live-region announcement. | G | Browser DOM | SortableList |
| 52 (pilot) | 100,000 row log viewer | Smooth scrolling over 100,000 measured rows. | H | Browser DOM | VirtualList |
| 53 | Chat history | Older messages load as you scroll up while the view holds position. | H | Browser DOM | VirtualList |
| 54 | Spreadsheet | 10,000 rows by 200 columns with a sticky header. | H | Browser DOM | VirtualGrid |
| 55 | Photo lane grid | Lanes follow the CSS, so resizing changes columns. | H | Browser DOM | VirtualList |
| 56 | Horizontal timeline | Strip of 5,000 measured cards, also right to left. | H | Browser DOM | VirtualList |
| 57 | Paged search results | Page 5 of 10,000 with an unknown total and jump to index. | H | Browser DOM | VirtualList |
| 58 | 50,000 row data table | Measured rows with a sticky header, sized to the container. | H | Browser DOM | VirtualList |
| 59 | Dialog modes lab | Modal, focus trap, non-modal and in-place side by side. | I | Browser DOM | Dialog |
| 60 | Right-to-left suite | Calendar, menu and tabs mirrored, arrow keys follow the direction. | I | Browser DOM | DirectionProvider; Calendar; Menu |
| 61 | Escape stack lab | Escape closes only the topmost layer, including a custom inline editor. | I | Browser DOM | Dismissal |
| 62 | Placement lab | A custom popup placed against an anchor and tracking it. | I | Browser DOM | Positioning |
| 63 | Generative art canvas | Canvas animation driven by Subscriptions. | J | Browser DOM | Canvas; HtmlSubscription |
| 64 | Live SVG chart | SVG redrawn from the Model on each Message. | J | Browser DOM | SVG drawing |
| 65 | Card board morph | Grid and list layouts morph using View Transitions. | J | Browser DOM | $.viewTransition |
| 66 | Keyboard game loop | A snake style game on keyboard Subscriptions and timers. | J | Browser DOM | HtmlKeyboard; Subscription |
| 67 | Local image picker | File chooser with a local preview. | J | Browser DOM | HtmlFiles; HtmlImages |
| 68 | Search with URL state | Query text, order and page live in the URL and survive reload. | K | Browser DOM | Router.patchSearch; Query |
| 69 | Guarded account area | Sign-in flow with guarded routes and a session service. | K | Browser DOM | Route; Router |
| 70 | Lazy settings route | A route loaded from its own chunk on first render. | K | Browser DOM | Component.lazy |
| 71 | Knowledge base | Markdown pages with live components embedded in the prose. | K | Browser DOM | Markdown; MarkdownVite |
| 72 | Embedded third-party widget | A Web Component hosted inside an Effect UI page. | K | Browser DOM | Html.customElement |
| 73 (pilot) | Upload lanes | Concurrent, switch and queue modes shown as three lanes. | L | Browser DOM | Command: concurrent, switch, queue |
| 74 | Cached live search | Cache, refetch on focus, optimistic update, prefetch on link hover. | L | Browser DOM | Query |
| 75 | Infinite feed | Load more with a cached, paged Query. | L | Browser DOM | Query.InfiniteService |
| 76 | Market ticker | A shared Stream backs one cached entry for many watchers. | L | Browser DOM | Query.StreamService |
| 77 | Shared cart | Deeply nested components read one Provider without prop plumbing. | L | Browser DOM | Provider |
| 78 | Failure isolation | One Component fails while the rest of the app keeps running. | L | Browser DOM | Component |
| 79 (pilot) | Prerendered launch page | Static HTML from a build, then hydrated into a live counter. | M | SSR / prerender | HtmlServerVite; HtmlHydrate |
| 80 | Server-rendered domain search | Routed pages served next to a shared HttpApi. | M | SSR / prerender | HtmlServerHttp |
| 81 | Shipped query results | The server ships results and the client does not refetch them. | M | SSR / prerender | HtmlServer.renderToHtml; HtmlHydrate |
| 82 | Live child kept off the server | A live-connection widget shows a fallback on the server. | M | SSR / prerender | Component.provide (server: false) |
| 83 (pilot) | Checkout message timeline | A checkout flow beside the Timeline with Model diffs. | N | DevTools | DevTools.layer; Timeline |
| 84 | Time-travel todo | Scrub back through earlier states and resume. | N | DevTools | DevTools: Time travel |
| 85 | Dashboard element picker | Click any element to find its Component instance. | N | DevTools | DevTools: Pick |
| 86 | Noisy game log | Mute noisy Message tags at runtime. | N | DevTools | DevTools: Noise control |
| 87 (pilot) | Cart Story report | Messages sent to update, with Commands resolved by hand. | O | Testing | Story |
| 88 | Signup Scene report | Driving the view by role and accessible name. | O | Testing | Scene; HtmlScene; HtmlLocator |
| 89 | Booking Play report | A whole flow with TestClock and real Commands, no browser. | O | Testing | Play; HtmlPlay; TestClock |
| 90 | Render and hydrate test | Server render followed by hydration in one test. | O | Testing | ssr |
| 91 | Terminal interaction test | Keys sent to a terminal app without native dependencies. | O | Testing | OpenTuiPlay |
| 92 (pilot) | Task board | Input, select and a list with focus switching. | P | Terminal (OpenTUI) | input; select; scrollbox |
| 93 | Ops tabs dashboard | Tab bar, sliders and bordered panels. | P | Terminal (OpenTUI) | tabSelect; slider; box |
| 94 | Log tailer | Scrollable log with line numbers and programmatic scrolling. | P | Terminal (OpenTUI) | scrollbox; lineNumber; OpenTuiCommand.scrollTo |
| 95 (pilot) | Code review viewer | Syntax view, diff and markdown notes. | P | Terminal (OpenTUI) | code; diff; markdown |
| 96 | ASCII splash and menu | Large ASCII title and styled menu text. | P | Terminal (OpenTUI) | asciiFont; text; b; i; u |
| 97 | Global shortcut palette | Key shortcuts that work regardless of focus. | P | Terminal (OpenTUI) | OpenTuiSubscription.shortcuts; onKeyPress |
| 98 | Paste and copy scratchpad | Multi-line editor with paste events and clipboard commands. | P | Terminal (OpenTUI) | textarea; onPaste; clipboard |
| 99 | Routed issue tracker | Screens with Back, opened at a deep path. | P | Terminal (OpenTUI) | RouterStack; Router.memory |
| 100 | Responsive dashboard | Panels reflow when the terminal is resized. | P | Terminal (OpenTUI) | OpenTuiSubscription.onResize; box |
| 101 | Hyperlinked changelog | Inline links and line breaks inside styled text. | P | Terminal (OpenTUI) | a; br; span |
| 102 | Measured layout inspector | Reads a box's size and position at run time. | P | Terminal (OpenTUI) | OpenTuiCommand.measure; box |
| 103 | Keyboard focus form | Commands move focus between an input, a select and a textarea. | P | Terminal (OpenTUI) | OpenTuiCommand.focus; input; select; textarea |
| 104 | Safe quit prompt | A confirmation before the app exits. | P | Terminal (OpenTUI) | OpenTuiCommand.quit; OpenTuiSubscription.shortcuts |
| 105 | Terminal game under the inspector | The terminal snake game streaming its timeline to the browser inspector. | P | Terminal (OpenTUI) | DevToolsHeadless |
| 106 (pilot) | Counter and list | Two screens with a counter, an input and a scrolling list. | Q | Native (React Native) | Native: view, text, scroll, input |
| 107 | Screen stack | Push and pop with slide and iOS swipe back. | Q | Native (React Native) | Stack; StackTransition; StackSwipe; NativeRouter |
| 108 | Pull to refresh feed | A list that refreshes from a network client. | Q | Native (React Native) | RefreshControl; NativeHttpClient |
| 109 | Sheet and modal | Bottom drawer and modal inside safe areas. | Q | Native (React Native) | Drawer; Modal; SafeArea |
| 110 | Gesture card stack | Pressable states and pan gestures with native animation. | Q | Native (React Native) | Pressable; Pan; Animation |
| 111 | Device settings | Appearance, alert, share and linking through device APIs. | Q | Native (React Native) | Appearance; Alert; Share; Linking |
| 112 | Chat composer on a phone | Input bar that rides above the software keyboard. | Q | Native (React Native) | KeyboardAvoidingView; input |
| 113 | Expanding settings rows | Rows that animate open and closed as layout changes. | Q | Native (React Native) | LayoutAnimation |
| 114 | Linked catalog | Items open detail screens through links and a deep link. | Q | Native (React Native) | Link; NativeRouter; Linking |
| 115 | Swipe-to-delete rows | Pan gesture removes a row and the rest slide up. | Q | Native (React Native) | Pan; Animation; LayoutAnimation |
| 116 | Photo viewer modal | Full-screen modal that respects the notch and home bar. | Q | Native (React Native) | Modal; SafeArea; Pressable |
| 117 | Native screen under test | The same screen driven by a test device with no phone. | Q | Native (React Native) | TestDevice |
| 118 (pilot) | Cart on web and terminal | One cart logic module with two views. | R | Cross-host (web + terminal) | Component.define; Story |
| 119 | Snake on two hosts | Shared game logic rendered in browser and terminal. | R | Cross-host (web + terminal) | SnakeGameLogic (shared) |
| 120 | Intent-named messages | Messages named by intent, not gesture, tested once. | R | Cross-host (web + terminal) | UiSchema.TaggedEnum; Story |

## 6. Headline concept sketches

The HTML version has 18 category sketches (one per category, also shown as a thumbnail strip at the top) and 10 headline concept sketches, all inline SVG and labelled sketch, not a screenshot. Markdown cannot embed them; this table lists the headline set.

| Sketch | Concept | Category | Target |
| --- | --- | --- | --- |
| tui | #94 Log tailer | P | Terminal (OpenTUI) |
| phone | #107 Screen stack | Q | Native (React Native) |
| travel | #84 Time-travel todo | N | DevTools |
| ssr | #79 Prerendered launch page | M | SSR / prerender |
| lanes | #73 Upload lanes | L | Browser DOM |
| virt | #52 100,000 row log viewer | H | Browser DOM |
| sheet | #5 Now-playing sheet | A | Browser DOM |
| cross | #118 Cart on web and terminal | R | Cross-host (web + terminal) |
| range | #33 Trip range picker | E | Browser DOM |
| report | #89 Booking Play report | O | Testing |

## 7. Build approach

**Recommendation: bundle the real library.** The web, SSR and DevTools designs are each a Vite entry built to one self-contained HTML with a plugin such as `vite-plugin-singlefile` (npm v2.3.4, MIT, [registry](https://registry.npmjs.org/vite-plugin-singlefile)), one build per design in a loop. A vanilla reimplementation would not show Effect UI and would redo the accessibility work the kit already does, so it is only a fallback if the spike fails. Pin `effect` to the exact version 4.2.0 so the designs do not drift while the API is in preview.

> **The repo is public.** All sources, builds, recordings and this plan are world-readable once pushed. The designs use placeholder text only, with no real names, hostnames, paths or personal data.

- **Shared:** `tokens.css` (dark palette, spacing, type, focus ring, motion durations) and `base.css` (reset, `color-scheme: dark`, focus-visible), inlined into each file at build time.
- **Template:** `designs/NNN-slug/{main.ts, style.css, NNN.cases.ts}`. The `cases` file names each state of the design (empty, open, error and so on) so the same states drive tests and the workbench.
- **File budget:** about 200 to 300 lines of TypeScript plus CSS in source per design; the bundled library is not counted. Bigger ideas split into a second small file.
- **Accessibility and motion:** `prefers-reduced-motion` honored, visible `:focus-visible`, full keyboard path, AA contrast on the dark palette, 44 px touch targets at 390 px.
- **Attribution:** each shipped file starts with a banner naming Effect UI, the MIT license and the copyright line; the gallery has a credits page with the full MIT text.

| Target | Build specifics |
| --- | --- |
| Browser | Vite entry per design, `effect@4.2.0`, single-file inlining. Cases file per design. No network, fonts or images from outside. |
| SSR | `vite build` with `HtmlServerVite` prerendering the routes; ship the static HTML. The server variant is documented by a transcript, not a running server. |
| DevTools | A separate QA build adds `DevTools.layer`; the shipped design omits it unless the design is itself a DevTools showcase (category N). |
| Testing | Vitest with `@effect/vitest` and happy-dom; a small script turns the run into an HTML report. |
| Terminal | Run on Bun; capture frames with `OpenTuiTest.captureFrame` at 80x24 and 120x40; render with an inline HTML player; keep the source runnable. |
| Native | Expo app following the repo's native example; screenshots from an emulator or device. A separate gate decides whether to continue. |
| Cross-host | Logic module with no host import, two thin views, one Story test on the logic. |

## 8. QA and the time-travel tool

The owner relayed that **Ben Davis** mentioned a time-travel dev tool for UI design and asked whether it can check the designs.

> **What Ben Davis actually said: not found.** I could not find any text of his that names a time-travel tool. Do not attribute a quote to him yet.

- **Identity (likely, not confirmed):** the X account [@davis7](https://x.com/davis7) has display name Ben Davis and the bio "Tech/AI YouTuber & Co-Host of @NerdSnipePod Podcast" (X API user lookup). The site [davis7.sh](https://davis7.sh/) is titled Ben Davis, and [GridVids](https://gridvids.com/ben-davis) lists a YouTube channel Ben Davis, 211 videos. I could not confirm this is the Ben Davis the owner means.
- **What I searched:** his 40 non-retweet X posts from Nov 25 to Dec 4, 2026 (all pages); a `from:davis7` full-archive search for "time travel", devtools, replay and rewind since Sep 1, 2026 (0 results); and for "Effect UI" or foldkit (0 results). None of his post text mentions time travel, Effect UI or devtools.
- **A lead, not evidence:** his Dec 4 post [x.com/davis7/status/2128710033798214020](https://x.com/davis7/status/2128710033798214020) carries a 21 minute video about how he prompts agents. A reply says "i need to try out effect UI for my websites too" ([post](https://x.com/matt_feroz/status/2128717535214252136)). That is a third party, and it does not show what Ben said. I could not transcribe the video here: there is no speech-to-text on the box and I did not use a paid service.
- **Other people praise the same tool:** Maxwell Brown, an Effect core contributor, [wrote](https://x.com/maxwellbrown/status/2126724021798731832): "make sure you enable the DevTools MCP server. Lets your agent read the message log, diff model state, time-travel the page, and dispatch messages directly to your app." Another user [wrote](https://x.com/eersnington/status/2125956455442575612): "effect ui devtools are insanely good".
- **Candidate tools:** (1) **Effect UI DevTools**, verified to have time travel, see below; (2) its predecessor Foldkit DevTools, same design ([docs](https://foldkit.dev/core/devtools)). Nothing else surfaced. To settle it, ask the owner for the link or the timestamp in Ben's video.

**Verified description of Effect UI DevTools time travel.** README: "Time travel, at the top of a selected entry, opens the time travel slider at that entry and paints the page as it was there. The root's container is hidden and an inert copy is painted beside it from each instance's Model, query results and props at that point, while the live app keeps running unseen." Source: [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md).

| Can check | Cannot check (use something else) |
| --- | --- |
| State transitions: the Model after every Message, with a diff of what changed | Visual layout, spacing, clipping or overflow at 1280 px and 390 px |
| The message timeline: golden sequences of Message tags per scenario | Color contrast and pixel diffs between builds |
| Causal chains: what sent a Message, which Commands it issued, how each ended | Frame rate or jank (use an fps probe) |
| Failed or interrupted Command runs, per instance | Accessibility tree quality and keyboard reachability beyond the Model (use axe and a keyboard script) |
| Render churn: counts of entries per tag via `count_entries` | The look of the paused copy as a faithful screenshot: it runs no Commands, Subscriptions or Layers, shows a fallback for Layer-provided slots, shows a modal dialog as a manual popover, and fixed-position toasts are not covered (per README and PR 606) |
| Replaying a bug: `show_entry` paints the page at an entry; `get_state` reads the Model there | Real device behavior (touch, software keyboard, haptics) |
| Which Component rendered an element: `find_instances` and Pick | Anything in a design that has no Messages (static visuals) |

**MCP tools exposed (verified, 16).** `list_sessions`, `list_instances`, `list_entries`, `count_entries`, `get_entry`, `get_chain`, `get_state`, `diff_state`, `show_entry`, `resume`, `set_recording`, `get_message_schema`, `find_instances`, `get_picked`, `dispatch` (off by default; needs `dispatch: true` or `--dispatch`), `wait`. Server: `http://127.0.0.1:4774/mcp`, loopback only, refuses requests with an Origin header, no token. In the browser, WebMCP registers 15 of them as `effect_ui_*` tools when `document.modelContext` exists (experimental). Source: [devtools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md).

| Target | Does DevTools work? | Status | Notes |
| --- | --- | --- | --- |
| Browser | Overlay, Timeline, Model diff, Pick, time travel, MCP | EXAMPLE | Used by snake, interrupting-commands and the launch site. The Vite plugin runs only in `vite dev`; `DevTools.layer` can be provided in any entry |
| SSR | Works on roots mounted with `HtmlHydrate.hydrate`; a server process can add `MessageLog.socket(..., { host: "server" })` to show its renders as sessions | DOC ONLY | README; no example |
| Terminal | `DevToolsHeadless.layer` streams to the browser inspector. Read-only: no time travel, no dispatch | EXAMPLE | snake-tui |
| Native | `DevToolsHeadless.layer({ host: "native" })` in a development build. Read-only like the terminal case | DOC ONLY | README; no example |
| Test runs | Not applicable. The `Inspector` core can ingest log entries in code | DOC ONLY | README |

**The Case workbench is the piece that matters most for design QA.** A `Case` names one state of a Component as data. The same Case runs as a Play test and renders in the browser at a stable URL through the workbench page of `DevToolsVite.plugin`. That gives one URL per state, which a screenshot script can visit. It is documented only in source and one docstring, so treat it as experimental. Sources: [Case.ts](https://raw.githubusercontent.com/Effect-TS/effect/main/packages/effect/src/ui/testing/Case.ts), [workbench.ts](https://raw.githubusercontent.com/Effect-TS/ui/main/packages/ui-devtools/src/internal/workbench.ts).

1. **Static gate:** type check with `strict` and `exactOptionalPropertyTypes`; lint; line budget (200 to 300).
2. **Logic tests (CI-grade, deterministic):** Story for update logic, Scene for the view by role and accessible name, Play for the whole flow with TestClock. DevTools does not replace these.
3. **Build gate:** build the single file; open it from `file://` with the network blocked; zero console errors; MIT banner present.
4. **State gate (DevTools):** run the design in a QA build under `vite dev` with `DevToolsVite.plugin`. A script or agent drives the scripted scenario, then via MCP checks: `list_entries` against a committed golden sequence of Message tags; `list_instances` shows no failed or interrupted Command runs; `count_entries` shows no render-churn storm; `diff_state` matches the golden Model diffs. Commit the golden timeline JSON beside the design.
5. **Visual gate:** for each Case state, load the workbench URL and take screenshots at 1280 px and 390 px; assert no horizontal overflow; keep them as the reviewer's evidence. For key timeline entries, `show_entry` then screenshot as a bonus for hard-to-reach states, marking it as the paused copy.
6. **Accessibility and motion gate:** axe on each state; keyboard-only path script; reduced-motion run.
7. **Performance gate:** fps probe via requestAnimationFrame sampling during the scripted interaction; record the number (box numbers are relative only).
8. **Review pack:** screenshots, golden timeline, test results, fps, axe result and line count in one page per design, for the owner's batch gate.

**Per-target variations.** Terminal: Story and OpenTuiPlay tests, golden character frames at 80x24 and 120x40, DevToolsHeadless timeline in the browser inspector (read-only, so no time-travel screenshots). SSR: view the prerendered HTML with scripts disabled, check hydration with an `ssr` test and a clean console. Native: Scene and Play tests with `TestDevice` for android and ios; screenshots only if a device toolchain exists; DevTools is documentation-only here. Testing designs: compare the rendered report to a fresh run.

> **Limits to remember.** The Vite plugin overlay does not run in builds or Vitest runs, so DevTools QA uses a dev server, not the shipped single file. WebMCP needs a browser that exposes `document.modelContext`, which I could not verify. The MCP server has no token and is loopback only. The packages are experimental, and the workbench is thinly documented.

## 9. Order of work

Every phase ends with a review gate where the owner approves before the next starts. A spike comes first, because three assumptions are unproven: the single-file build, terminal capture on Bun, and whether native screenshots are possible at all.

| Phase | Scope | Gate |
| --- | --- | --- |
| 0. Spike | Install `effect@4.2.0` and tooling (needs the owner's approval). Prove: a single-file web build opens from file://; DevTools QA run via MCP on one design; `captureFrame` on Bun; a prerendered SSR file; inspect whether the workbench works. Native: decide feasible or not | Approve approach, targets and any cuts |
| 1. Pilot (12) | #1 Palette for a design tool (Browser DOM); #17 Shipping country picker (Browser DOM); #32 Hotel booking calendar (Browser DOM); #52 100,000 row log viewer (Browser DOM); #73 Upload lanes (Browser DOM); #79 Prerendered launch page (SSR / prerender); #83 Checkout message timeline (DevTools); #87 Cart Story report (Testing); #92 Task board (Terminal (OpenTUI)); #95 Code review viewer (Terminal (OpenTUI)); #106 Counter and list (Native (React Native)); #118 Cart on web and terminal (Cross-host (web + terminal)). Plus gallery shell and credits page | Approve look, QA pack and budget |
| 2. Batch 1 (24) | Categories A, B, C, M (Overlays, Menus, Selection, SSR), remaining designs | Approval gate: review pack, then explicit yes |
| 3. Batch 2 (22) | Categories D, E, N, O (Forms, Dates, DevTools, Testing), remaining designs | Approval gate: review pack, then explicit yes |
| 4. Batch 3 (24) | Categories F, G, H, I, R (Disclosure, Gestures, Virtualization, Accessibility labs, Cross-host), remaining designs | Approval gate: review pack, then explicit yes |
| 5. Batch 4 (15) | Categories J, K, L (Canvas and SVG, Routing, Architecture), remaining designs | Approval gate: review pack, then explicit yes |
| 6. Batch 5 (12) | Categories P (Terminal), remaining designs | Approval gate: review pack, then explicit yes |
| 7. Batch 6 (11) | Category Q (native), remaining designs, only if the spike shows native can run | Approval gate, then final sign-off and the local copy on the owner's go-ahead |

12 + 24 + 22 + 24 + 15 + 12 + 11 = 120. Each batch ends with an approval gate. The 100-design and 94-design options were considered and rejected: 100 left terminal and native too thin to show their strengths, and 94 dropped native entirely.

## 10. How the 120 get built

**Recommendation: Cursor cloud agents working in one GitHub repo, one pull request per batch, with nothing built or installed on the owner's laptop.** The owner asked whether to use cloud agents or the laptop. This is the plan, not something already running.

> **Public repo and live page.** The repo will be **public**, and this plan page is to be published as a GitHub Pages site so it renders as a live web page (the owner asked for this). Nothing is published yet, and publishing needs the owner's go-ahead. Because the repo is public, no personal data, tokens, local paths or private hostnames may be committed: every pull request gets a scrub check (a grep for names, paths, hostnames, UUIDs and keys) from Tess before it can merge. Hostnames and paths in this document are illustrative placeholders.

> **Status.** The owner has **not yet approved the install spike**. Until the owner does, nothing is installed on the Grok Bot computer, in a cloud agent or on the laptop, and the GitHub repo does not exist. Whether a cloud-agent VM can run Bun, Vite and headless Chrome is **unverified**; the spike checks it.

| Role | Owner | Does what |
| --- | --- | --- |
| Specs and sketches | Frank | Writes one spec per design (concept, module, states as Cases, acceptance checks) and the sketch for it; does the visual QA of every batch |
| Cloud-agent runs | Devin | Owns launching and supervising the cloud agents that write the designs, one branch per category group, merged into one batch branch and one pull request |
| Testing | Tess | Tests each pull request: type check, Story, Scene and Play tests, build, and the path checks in the QA section |
| Orchestration | Chief | Sequences batches and relays gates to the owner |
| Approval | Owner | Explicit yes before the spike, before each batch starts if the owner wants, and before every merge. No merge happens without it |

1. **Repo.** One GitHub repo holds everything: the per-design sources, the per-design standalone HTML builds, terminal recordings and players, native sources and screenshots, the specs, the gallery index and the credits and license page. **The repo is public** (the owner's decision), so everything committed is world-readable. Creating it needs the owner's approval; the name is not chosen.
2. **Spec and sketch.** Frank writes the specs and sketches for a batch before any code (the sketches in this document are the first set).
3. **Cloud agents build.** Devin starts cloud agents against the repo. Each writes designs from the specs, within the 200 to 300 line budget, and opens work on a branch.
4. **Pull request per batch.** The batch branch becomes one pull request. Batch sizes and gates are in the order of work.
5. **Test.** Tess runs the tests on the pull request.
6. **QA on the Grok Bot computer.** Frank fetches the pull request and runs headless Chrome screenshots at 1280 px and 390 px, axe, the fps probe and the DevTools state gate from the QA section. This needs Playwright, axe and the build tooling installed on the Grok Bot computer, which is part of the spike and not yet approved.
7. **Review pack to the owner.** Screenshots, golden timelines, test results, fps, axe and line counts per design.
8. **Merge only on the owner's explicit yes.** Nothing merges, deploys or publishes on its own.
9. **Final delivery: a local copy of the whole project.** Because everything lives in one repo, the owner can clone it or download it as a zip onto the owner's laptop at any time. The final handoff is a copy of the finished project into a Downloads folder on the owner's laptop, made **only with the owner's explicit go-ahead**, and not before the last batch is merged. The gallery is built to open offline from that local copy: relative links only, every design a single file, the terminal players and the credits page inline, and no network, CDN or web font.

> **Native exception.** A real iOS or Android simulator or device check is a separate step that needs the owner's approval, because a cloud VM may not run iOS or Android simulators. That is **unverified**. Native designs are the last batch (Batch 6) and are gated on the spike result. Native also carries these risk flags: examples exist in the repo but nothing was run here, the `react-native` peer is `>=0.83.0` in package.json and `>=0.88.0` in the README, and it may not run in our environment.

|  | Cursor cloud agents (recommended) | Working on the laptop |
| --- | --- | --- |
| Pros | Nothing installed on the laptop; the laptop need not stay awake; parallel runs; every change is a reviewable pull request | Fast feedback; real devices and simulators are at hand for native; no repo needed until the end |
| Cons | Cost is unverified and counts against the plan; VM capabilities such as Bun, headless Chrome and simulators are unverified; native cannot be confirmed there | Laptop must stay awake for hours; local installs of Node, Bun, Vite and test tools; risk to the owner's machine and its files; each command needs the owner's approval, which adds friction across 120 designs |
| Why | Chosen: it keeps the owner's machine untouched and gives a gate per batch | Not chosen for the reasons in the Cons cell |

**Local copy, in one line.** Clone the repo or download the zip at any time; the final Downloads copy happens on the owner's go-ahead; the gallery opens offline from it.

## 11. Presentation

- A standalone dark gallery `index.html`: card grid, one card per design with number, name, category, target, module chips, file size and a link to its file.
- Filters by category (18), by target (7) and by module, plus text search; the same filter logic as the concept list in this plan.
- Thumbnails are static 1280 px screenshots; on hover or tap a lazy live iframe preview loads for web designs. Terminal cards open the HTML terminal player; native cards show screenshots or video; test cards open the report.
- A credits and license page: the full MIT text, "Copyright (c) 2023 Effectful Technologies Inc", links to the Effect repo and ui.effect.website, and a plain statement that the designs are independent work, not official Effect designs.
- Delivered as a folder or zip with a name outside dist, build and out (for example `ui_effect_gallery`).

## 12. Effort estimates (estimates, not measurements)

| Target | Designs | Minutes per design (estimate) | Hours (estimate) |
| --- | --- | --- | --- |
| Browser DOM | 78 | 20 to 40 | 26 to 52 |
| SSR / prerender | 4 | 40 to 60 | 3 to 4 |
| DevTools | 4 | 40 to 60 | 3 to 4 |
| Testing | 5 | 30 to 45 | 2 to 4 |
| Terminal (OpenTUI) | 14 | 40 to 70 | 9 to 16 |
| Native (React Native) | 12 | 90 to 180 | 18 to 36 |
| Cross-host (web + terminal) | 3 | 60 to 90 | 3 to 4 |
| Subtotal (from unrounded rows) | 120 |  | 64 to 121 |
| With 15 to 25% rework |  |  | 74 to 151 |

Add the spike (about 1 to 1.5 days) and the gallery shell with credits (about 1 day). Review time for the owner is about 20 to 30 minutes per batch, so 2.5 to 3 hours across 6 batches. Calendar time depends on how many builders run in parallel. All figures are guesses and should be replaced by measured numbers after the pilot.

## 13. License and attribution

- **MIT with attribution.** The notice "shall be included in all copies or substantial portions of the Software". Every shipped file that inlines the library carries the notice, and the gallery has a credits page. Source: [LICENSE](https://raw.githubusercontent.com/Effect-TS/effect/main/LICENSE).
- **No restriction** on commercial use, redistribution or modification. No terms page exists on the site.
- **Reimplementation is not required** by the license. Bundling the real library into single HTML files is allowed.
- **Base UI:** checked. It is MIT, Copyright (c) 2019 Material-UI SAS ([repo](https://github.com/mui/base-ui), [LICENSE](https://raw.githubusercontent.com/mui/base-ui/master/LICENSE)). Effect UI cites Base UI only as a behavior reference in comments (two mentions in `Dialog.ts`; I found none in Combobox, Tabs or Drawer). I did not audit every file for copied Base UI code. We copy nothing from Base UI, so no extra notice is needed from us, but if a design reuses Base UI's own code or docs, keep its notice.
- **Third-party pieces in the pipeline:** `vite-plugin-singlefile` (MIT), `@opentui/core` (MIT, npm), React Native (not checked). Credits page lists whatever ends up bundled.
- **Trademark:** no rules found for the Effect name or logo. Do not use the logo; say the work is independent.

## 14. Risks and open questions

1. **Preview software.** Docs call it experimental; the repo moved and the old one was archived days after launch; API names changed between the snapshot imports (`@effect/ui`) and 4.2.0 (`effect/ui`). Pin exact versions and re-read docs at 4.2.0 before the spike.
2. **Docs lag.** The site article still shows the old install. Treat the monorepo READMEs as current and verify examples against 4.2.0 in the spike.
3. **Native may not run.** The repo has native examples, but nothing was run here; the `react-native` peer is `>=0.83.0` in package.json and `>=0.88.0` in the README; there is no JDK, Android SDK or Xcode on the box; a cloud VM may not run iOS or Android simulators (unverified). Batch 6 is gated on the spike.
4. **Targets that may not run.** Terminal needs Bun or Node 26.4+ (this box has Bun 1.4.4 and Node 24.22.1). Native needs a device toolchain the box lacks. SSR hydration from file:// is unverified.
5. **Single-file bundling** with Effect is unproven; bundle size per file is unknown (the vendor's benchmark app is 52.8 kB compressed before the kit).
6. **DevTools in QA:** the plugin only runs in `vite dev`; WebMCP is experimental; the workbench is lightly documented; the paused copy is not a faithful screenshot.
7. **Kit module drift:** the monorepo has two modules (Sortable, SortableGroup) the site does not list. Designs use only the 55 listed plus DrawerProvider unless the owner approves the extras.
8. **Touch-only behavior** (Swipe, long press, VirtualKeyboard) is only partly testable in headless desktop Chrome.
9. **Time travel mismatch:** Ben Davis's statement is unverified, so the tool he meant may be different.

**Open questions:** Which video or post of Ben Davis mentions the tool? One shared visual system or 120 distinct looks? English only, or some right-to-left content (the right-to-left designs)? Is a device available for native? Which repo name?

## 15. Decisions the owner needs to make

1. Scope is decided: 120 designs, 18 categories, 7 targets. Only the order of work and any later cuts remain open (for example dropping Batch 6 if native fails the spike).
2. Approve the spike (not yet approved), including installing `effect@4.2.0`, Vite, `vite-plugin-singlefile`, Vitest, Playwright and axe on the box. Nothing is installed until he says yes.
3. Native: keep, defer or drop, given it needs a device toolchain and the macOS port lists unsupported features. Who supplies a device or emulator?
4. Terminal runtime: use Bun 1.4.4 already on the box, or require Node 26.4+.
5. Pin to `effect@4.2.0` exactly, or track newer 4.x releases.
6. Time-travel tool: send the link or timestamp of Ben Davis's mention so the tool can be confirmed, and accept that DevTools supplements, not replaces, tests, screenshots and axe.
7. Visual direction: one shared design system or 120 distinct looks.
8. Use the 57-module monorepo kit (adds Sortable, SortableGroup) or only the 55 listed.
9. Gallery hosting is decided: GitHub Pages from the public repo. Open: whether the Effect name may appear in titles.
10. The repo is public (decided). Name the repo and who may merge. Creating it, and publishing the plan as a GitHub Pages site, need the owner's go-ahead.
11. Cloud-agent cost: usage counts against the owner's plan and is not estimated here (unverified). Decide a budget per batch.
12. Native device check: approve a separate step with a real simulator or device if a design needs it (feasibility on a cloud VM is unverified).
13. Final local copy: say where on the laptop (a Downloads folder, for example `C:\Users\<you>\Downloads\<project-folder>`, illustrative) and when; nothing is copied until the owner says go.

## Sources

- [Site article (HTML)](https://ui.effect.website/)
- [Site article (Markdown)](https://ui.effect.website/article.md)
- [Effect blog: Effect UI](https://effect.website/blog/effect-ui)
- [Monorepo: Effect-TS/effect](https://github.com/Effect-TS/effect)
- [Examples (monorepo)](https://github.com/Effect-TS/effect/tree/main/examples/ui)
- [Kit sources (monorepo)](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui/kit)
- [Archived repo: Effect-TS/ui](https://github.com/Effect-TS/ui)
- [npm: effect 4.2.0 metadata](https://registry.npmjs.org/effect/4.2.0)
- [DevTools README](https://github.com/Effect-TS/effect/blob/main/packages/ui/devtools/README.md)
- [OpenTUI README](https://github.com/Effect-TS/effect/blob/main/packages/ui/opentui/README.md)
- [Native README](https://github.com/Effect-TS/effect/blob/main/packages/ui/native/README.md)
- [Native macOS example README](https://raw.githubusercontent.com/Effect-TS/ui/main/examples/native-macos/README.md)
- [Case.ts (workbench cases)](https://raw.githubusercontent.com/Effect-TS/effect/main/packages/effect/src/ui/testing/Case.ts)
- [LLMS.md (framework guide)](https://raw.githubusercontent.com/Effect-TS/ui/main/LLMS.md)
- [PR 606: time travel cursor](https://github.com/Effect-TS/ui/pull/606)
- [Effect 4 Handbook: UI](https://eugene1g.github.io/effect-handbook/systems/ui)
- [Foldkit DevTools](https://foldkit.dev/core/devtools)
- [MIT LICENSE](https://raw.githubusercontent.com/Effect-TS/effect/main/LICENSE)
- [Base UI LICENSE](https://raw.githubusercontent.com/mui/base-ui/master/LICENSE)
- [Ben Davis on X](https://x.com/davis7)
- [Ben Davis site](https://davis7.sh/)
- [Ben Davis on GridVids](https://gridvids.com/ben-davis)
- [vite-plugin-singlefile (npm)](https://registry.npmjs.org/vite-plugin-singlefile)
