/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import puppeteer from "puppeteer-core"

const out = resolve("docs/qa/pilot")
mkdirSync(out, { recursive: true })
const chrome = "/usr/bin/google-chrome"
const root = resolve(".")
const axeSource = readFileSync(resolve("node_modules/axe-core/axe.min.js"), "utf8")
const notes = []
const failures = []
const log = (line) => {
  console.log(line)
  notes.push(line)
}
const fail = (line) => {
  failures.push(line)
  log(`FAIL ${line}`)
}
const fileUrl = (rel) => "file://" + resolve(root, rel)

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
    "--font-render-hinting=none"
  ]
})

async function open(rel, width, height, options = {}) {
  const page = await browser.newPage()
  page.on("pageerror", (err) => log(`pageerror ${rel}: ${err.message}`))
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  if (options.scheme) {
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: options.scheme }])
  }
  await page.setJavaScriptEnabled(options.js !== false)
  await page.goto(fileUrl(rel), { waitUntil: "load", timeout: 20000 })
  if (options.js !== false) {
    await page.waitForSelector("h1", { timeout: 15000 }).catch(() => {})
    await new Promise((r) => setTimeout(r, options.wait ?? 300))
  }
  return page
}

async function shot(page, name) {
  await page.screenshot({ path: resolve(out, `${name}.png`) })
  log(`shot ${name}`)
}

async function injectAxe(target) {
  const has = await target.evaluate(() => typeof window.axe !== "undefined").catch(() => false)
  if (!has) await target.evaluate(axeSource)
}

async function axeOf(target, label) {
  await injectAxe(target)
  const violations = await target.evaluate(async () => {
    const result = await window.axe.run(document, { resultTypes: ["violations"] })
    return result.violations
      .filter((item) => item.impact === "serious" || item.impact === "critical")
      .map((item) => ({
        id: item.id,
        impact: item.impact,
        help: item.help,
        nodes: item.nodes.slice(0, 4).map((node) => node.target.join(" "))
      }))
  })
  if (violations.length === 0) log(`axe 0 ${label}`)
  else {
    for (const item of violations) log(`axe ${item.impact} ${label} ${item.id} ${item.nodes.join(" | ")}`)
  }
  return violations
}

async function reducedMotion(page, label) {
  const ok = await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      let rules
      try { rules = [...sheet.cssRules] } catch { continue }
      if (rules.some((rule) => rule.cssText.includes("prefers-reduced-motion"))) return true
    }
    return false
  })
  if (!ok) fail(`reduced-motion missing ${label}`)
}

async function overlapOf(page, label) {
  const hits = await page.evaluate(() => {
    const dialog = document.querySelector("[role=dialog][data-open], [role=dialog]:not([hidden])")
    const dialogOpen = dialog instanceof HTMLElement && dialog.getBoundingClientRect().height > 40
    const skip = (el) => {
      const style = getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return true
      if (rect.width < 2 || rect.height < 2) return true
      if (el.closest("iframe")) return true
      if (dialogOpen && !dialog.contains(el) && el !== dialog) return true
      return false
    }
    const visibleBox = (el) => {
      let rect = el.getBoundingClientRect()
      let node = el.parentElement
      while (node && node !== document.documentElement) {
        const style = getComputedStyle(node)
        const clips = /(auto|scroll|hidden|clip)/.test(`${style.overflow}${style.overflowX}${style.overflowY}`)
        if (clips) {
          const box = node.getBoundingClientRect()
          const left = Math.max(rect.left, box.left)
          const top = Math.max(rect.top, box.top)
          const right = Math.min(rect.right, box.right)
          const bottom = Math.min(rect.bottom, box.bottom)
          rect = { left, top, right, bottom, width: right - left, height: bottom - top }
          if (rect.width <= 1 || rect.height <= 1) return null
        }
        node = node.parentElement
      }
      return rect
    }
    const nodes = [...document.querySelectorAll("button, input, select, a, h1, h2, h3, p, label, li, [role=status]")].filter((el) => !skip(el))
    const hits = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]
        const b = nodes[j]
        if (a.contains(b) || b.contains(a)) continue
        const ra = visibleBox(a)
        const rb = visibleBox(b)
        if (!ra || !rb) continue
        const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left)
        const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top)
        if (ix > 1 && iy > 1) {
          hits.push(`${a.tagName}:${(a.textContent || "").trim().slice(0, 24)} x ${b.tagName}:${(b.textContent || "").trim().slice(0, 24)} ${Math.round(ix)}x${Math.round(iy)}`)
        }
      }
    }
    return hits.slice(0, 12)
  })
  if (hits.length === 0) log(`overlap none ${label}`)
  else fail(`overlap ${label} ${hits.join(" || ")}`)
  return hits
}

async function ringsOf(page, label) {
  const bad = await page.evaluate(() => {
    const controls = [...document.querySelectorAll("button, input, select, a, [tabindex='0']")]
    const bad = []
    for (const el of controls) {
      if (el.disabled || el.getAttribute("aria-hidden") === "true") continue
      const style = getComputedStyle(el)
      if (style.display === "none" || style.visibility === "hidden") continue
      const before = el.getBoundingClientRect()
      if (before.width < 2 || before.height < 2) continue
      el.scrollIntoView({ block: "center", inline: "nearest" })
      el.focus({ focusVisible: true })
      const next = getComputedStyle(el)
      const outline = Number.parseFloat(next.outlineWidth) || 0
      const offset = Number.parseFloat(next.outlineOffset) || 0
      const pad = outline + Math.max(offset, 0)
      const box = el.getBoundingClientRect()
      const ring = next.outlineStyle !== "none" && outline >= 2
      const fully = box.left - pad >= -1 && box.top - pad >= -1 && box.right + pad <= innerWidth + 1 && box.bottom + pad <= innerHeight + 1
      if (!ring || !fully) {
        bad.push(`${(el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().slice(0, 40)} ring=${ring} fully=${fully}`)
      }
    }
    return bad.slice(0, 12)
  })
  if (bad.length === 0) log(`rings ok ${label}`)
  else fail(`rings ${label} ${bad.join(" || ")}`)
}

async function gate(page, label) {
  await reducedMotion(page, label)
  await overlapOf(page, label)
  await ringsOf(page, label)
  const violations = await axeOf(page, label)
  const own = violations.filter((item) => !label.includes("inspector-inner"))
  if (own.length > 0 && !label.includes("inspector-inner")) {
    fail(`axe ${label} ${own.map((item) => item.id).join(",")}`)
  }
  return violations
}

const sequences = [
  { start: "2026-06-15", keys: ["PageDown", "PageDown", "PageUp"], expect: "2026-07-15" },
  { start: "2026-06-15", keys: ["PageDown", "PageUp"], expect: "2026-06-15" },
  { start: "2026-06-16", keys: ["PageDown", "PageDown", "PageUp"], expect: "2026-07-17" },
  { start: "2026-06-16", keys: ["PageDown", "PageDown", "PageDown", "PageUp", "PageUp"], expect: "2026-06-30" },
  { start: "2026-06-16", keys: ["PageDown", "ArrowRight", "ArrowRight"], expect: "2026-07-19" },
  { start: "2026-06-02", keys: ["PageDown", "PageDown", "PageUp"], expect: "2026-07-03" },
  { start: "2026-06-30", keys: ["PageDown", "PageDown", "PageUp"], expect: "2026-07-30" },
  { start: "2026-06-30", keys: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"], expect: "2026-08-04" }
]

async function showMonth(page, month) {
  for (let hop = 0; hop < 8; hop++) {
    const shown = await page.evaluate(() =>
      document.querySelector("button.day[data-iso]:not([data-outside-month])")?.getAttribute("data-iso")?.slice(0, 7) ?? ""
    )
    if (shown === month) return
    await page.click(`[aria-label="${month > shown ? "Next month" : "Previous month"}"]`)
    await new Promise((r) => setTimeout(r, 40))
  }
}

async function arm(page, iso) {
  await showMonth(page, iso.slice(0, 7))
  const ok = await page.evaluate((iso) => {
    const button = document.querySelector(`button.day[data-iso="${iso}"]:not([data-outside-month])`)
    if (!(button instanceof HTMLButtonElement)) return false
    button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))
    button.focus()
    return document.activeElement === button
  }, iso)
  if (!ok) fail(`could not focus ${iso}`)
}

async function pressKeys(page, keys, gap) {
  await page.evaluate(async (keys, gap) => {
    for (const key of keys) {
      const active = document.activeElement
      const day = active instanceof HTMLElement && active.matches("button.day") && active.isConnected
        ? active
        : document.querySelector("button.day[data-iso]:not([data-outside-month])")
      day?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
      if (gap > 0) await new Promise((r) => setTimeout(r, gap))
    }
  }, keys, gap)
  const start = Date.now()
  let last = ""
  while (Date.now() - start < 900) {
    last = await page.evaluate(() => document.activeElement?.getAttribute?.("data-iso") ?? "")
    await new Promise((r) => setTimeout(r, 25))
    const again = await page.evaluate(() => document.activeElement?.getAttribute?.("data-iso") ?? "")
    if (again === last && last !== "") break
  }
  return last
}

async function inspectorFrame(page) {
  const child = page.frames().find((frame) => frame !== page.mainFrame())
  return child ?? null
}

async function covered(page) {
  await page.evaluate(() => window.scrollTo(0, 0))
  return page.evaluate(() => {
    const frame = document.querySelector("iframe[data-effect-ui-devtools]")
    if (!(frame instanceof HTMLElement)) return ["no-inspector"]
    const fr = frame.getBoundingClientRect()
    const hits = []
    for (const el of document.querySelectorAll("#root button, #root input, #root h1, #root h2, #root p, #root label")) {
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      const ix = Math.min(rect.right, fr.right) - Math.max(rect.left, fr.left)
      const iy = Math.min(rect.bottom, fr.bottom) - Math.max(rect.top, fr.top)
      if (ix > 1 && iy > 1) hits.push((el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40))
    }
    return hits
  })
}

try {
  for (const width of [1280, 390]) {
    const page = await open("designs/001-palette/dist/index.html", width, 800)
    await shot(page, `001-${width}-default`)
    await gate(page, `001 ${width} default`)
    await page.click("#palette-trigger")
    await page.waitForSelector("[role=dialog]")
    await shot(page, `001-${width}-open`)
    const dim = await page.evaluate(() => {
      const backdrop = document.querySelector(".backdrop")
      if (!(backdrop instanceof HTMLElement)) return "missing"
      const rect = backdrop.getBoundingClientRect()
      const bg = getComputedStyle(backdrop).backgroundColor
      const covers = rect.width >= window.innerWidth - 2 && rect.height >= window.innerHeight - 2
      return `${covers ? "covers" : "short"} ${Math.round(rect.width)}x${Math.round(rect.height)} ${bg}`
    })
    log(`001 backdrop ${width} ${dim}`)
    if (!dim.startsWith("covers") || !dim.includes("0.6")) fail(`001 backdrop ${width} ${dim}`)
    const count = await page.$eval(".count", (el) => el.textContent?.trim() ?? "")
    if (count !== "15 actions") fail(`001 count ${width} ${count}`)
    const placeholder = await page.$eval("[aria-label='Filter actions']", (el) => el.getAttribute("placeholder"))
    if (placeholder !== "Filter actions") fail(`001 placeholder ${placeholder}`)
    await gate(page, `001 ${width} open`)
    await page.type("[aria-label='Filter actions']", "zzzz")
    await shot(page, `001-${width}-empty`)
    await gate(page, `001 ${width} empty`)
    await page.click("[aria-label='Filter actions']")
    await page.keyboard.down("Control")
    await page.keyboard.press("KeyA")
    await page.keyboard.up("Control")
    await page.keyboard.press("Backspace")
    await page.keyboard.type("Zoom in")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await new Promise((r) => setTimeout(r, 150))
    const status = await page.$eval("[role=status]", (el) => el.textContent?.trim() ?? "")
    log(`001 status ${width} ${status}`)
    if (status !== "Zoom in ran. Zoom is now 110%.") fail(`001 status ${width} ${status}`)
    await shot(page, `001-${width}-ran`)
    await page.close()
  }

  for (const width of [1280, 390]) {
    const page = await open("designs/017-country-picker/dist/index.html", width, 800)
    await shot(page, `017-${width}-default`)
    await gate(page, `017 ${width} default`)
    const clearHidden = await page.$("#clear-country")
    if (clearHidden) fail(`017 clear visible while empty ${width}`)
    await page.click("[aria-label='Filter countries']")
    await page.waitForSelector("[role=listbox]")
    const align = await page.evaluate(() => {
      const input = document.querySelector("[aria-label='Filter countries']")
      const popup = document.querySelector("[data-combobox-positioner]")
      const empty = document.querySelector(".empty")
      const ir = input.getBoundingClientRect()
      const pr = popup.getBoundingClientRect()
      const emptyH = empty instanceof HTMLElement && getComputedStyle(empty).display !== "none" ? empty.getBoundingClientRect().height : 0
      return { dx: Math.round(pr.left - ir.left), dw: Math.round(pr.width - ir.width), emptyH: Math.round(emptyH) }
    })
    log(`017 align ${width} ${JSON.stringify(align)}`)
    if (Math.abs(align.dx) > 2 || Math.abs(align.dw) > 2) fail(`017 align ${width} ${JSON.stringify(align)}`)
    if (align.emptyH > 8) fail(`017 empty band ${width} ${align.emptyH}`)
    await shot(page, `017-${width}-open`)
    await gate(page, `017 ${width} open`)
    await page.click("[aria-label='Filter countries']")
    await page.keyboard.type("zzzz")
    await shot(page, `017-${width}-nomatch`)
    await page.keyboard.press("Escape")
    const kept = await page.$eval("[aria-label='Filter countries']", (el) => ({
      value: el.value,
      expanded: el.getAttribute("aria-expanded")
    }))
    log(`017 esc empty ${width} ${JSON.stringify(kept)}`)
    if (kept.value !== "zzzz" || kept.expanded === "true") fail(`017 esc keeps text ${width} ${JSON.stringify(kept)}`)
    await page.click("#clear-country")
    const cleared = await page.$eval("[aria-label='Filter countries']", (el) => el.value)
    if (cleared !== "") fail(`017 clear ${cleared}`)
    await page.click("[aria-label='Filter countries']")
    await page.keyboard.type("Sample North Amberarch")
    await page.keyboard.press("Enter")
    await new Promise((r) => setTimeout(r, 100))
    await page.keyboard.type("zzzz")
    await page.keyboard.press("Escape")
    const restored = await page.$eval("[aria-label='Filter countries']", (el) => ({
      value: el.value,
      expanded: el.getAttribute("aria-expanded")
    }))
    log(`017 esc restore ${width} ${JSON.stringify(restored)}`)
    if (!restored.value.includes("Amberarch") || restored.expanded === "true") fail(`017 esc restore ${width} ${JSON.stringify(restored)}`)
    await page.keyboard.type("zzzz")
    await page.keyboard.press("Tab")
    const blurred = await page.$eval("[aria-label='Filter countries']", (el) => el.getAttribute("aria-expanded"))
    if (blurred === "true") fail(`017 blur leaves list open ${width}`)
    await shot(page, `017-${width}-selected`)
    await gate(page, `017 ${width} selected`)
    await page.close()
  }

  {
    const page = await open("designs/032-hotel-calendar/dist/index.html", 1280, 900)
    await showMonth(page, "2026-06")
    await shot(page, "032-1280-default")
    await gate(page, "032 1280 default")
    const prev = await page.$eval("[aria-label='Previous month']", (el) => el.textContent?.trim())
    if (prev !== "Previous month") fail(`032 prev name ${prev}`)
    await page.click("button.day[data-iso='2026-06-19']")
    await new Promise((r) => setTimeout(r, 80))
    const checkIn = await page.$eval("[role=status]", (el) => el.textContent?.trim() ?? "")
    log(`032 check-in ${checkIn}`)
    if (!checkIn.includes("Check-in") || !checkIn.includes("19 Jun")) fail(`032 check-in ${checkIn}`)
    await shot(page, "032-1280-checkin")
    await page.click("button.day[data-iso='2026-06-22']")
    await new Promise((r) => setTimeout(r, 80))
    const stay = await page.$eval("[role=status]", (el) => el.textContent?.trim() ?? "")
    log(`032 stay ${stay}`)
    if (!stay.includes("Fri 19 Jun") || !stay.includes("Mon 22 Jun")) fail(`032 human dates ${stay}`)
    await shot(page, "032-1280-stay")
    await page.click("button.day[data-iso='2026-06-16']")
    await page.click("button.day[data-iso='2026-06-20']")
    await new Promise((r) => setTimeout(r, 80))
    const rejected = await page.evaluate(() => ({
      summary: document.querySelector("[role=status]")?.textContent?.trim() ?? "",
      error: document.querySelector("[role=alert]")?.textContent?.trim() ?? ""
    }))
    log(`032 reject ${JSON.stringify(rejected)}`)
    if (!rejected.summary.includes("19 Jun") || !rejected.error.includes("18 Jun")) fail(`032 reject ${JSON.stringify(rejected)}`)
    await shot(page, "032-1280-error")
    await gate(page, "032 1280 error")
    await page.click("#clear-dates")
    await shot(page, "032-1280-cleared")
    await page.close()
  }
  {
    const page = await open("designs/032-hotel-calendar/dist/index.html", 390, 800)
    await showMonth(page, "2026-06")
    await shot(page, "032-390-default")
    await gate(page, "032 390 default")
    const before = await page.$eval(".grid", (el) => el.getBoundingClientRect().top)
    await page.click("button.day[data-iso='2026-06-16']")
    await page.click("button.day[data-iso='2026-06-20']")
    await new Promise((r) => setTimeout(r, 80))
    const after = await page.$eval(".grid", (el) => el.getBoundingClientRect().top)
    log(`032 grid jump ${before} -> ${after}`)
    if (Math.abs(after - before) > 1) fail(`032 grid jumped ${before} -> ${after}`)
    await shot(page, "032-390-error")
    await page.close()
  }
  {
    const page = await open("designs/032-hotel-calendar/dist/index.html", 1100, 800)
    let mismatches = 0
    for (const gap of [0, 10]) {
      for (const sequence of sequences) {
        for (let run = 0; run < 10; run++) {
          await arm(page, sequence.start)
          const got = await pressKeys(page, sequence.keys, gap)
          if (got !== sequence.expect) {
            mismatches++
            if (mismatches <= 8) fail(`032 burst gap ${gap} ${sequence.start} ${sequence.keys.join(",")} run ${run} got ${got} want ${sequence.expect}`)
          }
        }
      }
      log(`032 gap ${gap} mismatches so far ${mismatches}`)
    }
    if (mismatches === 0) log("032 bursts 8 sequences x 10 runs x 2 gaps match")
    await page.close()
  }

  for (const width of [1280, 390]) {
    const page = await open("designs/052-log-viewer/dist/index.html", width, 800)
    await shot(page, `052-${width}-default`)
    await gate(page, `052 ${width} default`)
    const windowText = await page.$eval(".meta", (el) => el.textContent?.trim() ?? "")
    log(`052 window ${width} ${windowText}`)
    if (!windowText.startsWith("Showing rows") || !windowText.includes("100,000")) fail(`052 window ${windowText}`)
    await page.click("[aria-label='Row number']")
    await page.keyboard.down("Control")
    await page.keyboard.press("KeyA")
    await page.keyboard.up("Control")
    await page.keyboard.type("100000")
    await page.keyboard.press("Enter")
    await new Promise((r) => setTimeout(r, 100))
    const high = await page.evaluate(() => ({
      value: document.querySelector("[aria-label='Row number']").value,
      notice: document.querySelector("[role=alert]")?.textContent?.trim() ?? ""
    }))
    log(`052 high ${width} ${JSON.stringify(high)}`)
    if (high.value !== "99999" || !high.notice.includes("99,999") || !high.notice.includes("Enter 0 to 99,999")) fail(`052 high ${JSON.stringify(high)}`)
    await shot(page, `052-${width}-clamp`)
    await page.click("[aria-label='Row number']")
    await page.keyboard.down("Control")
    await page.keyboard.press("KeyA")
    await page.keyboard.up("Control")
    await page.keyboard.type("-4")
    await page.keyboard.press("Enter")
    const low = await page.$eval("[role=alert]", (el) => el.textContent?.trim() ?? "")
    if (!low.includes("Showing row 0, the first row.")) fail(`052 low ${low}`)
    await page.click("[aria-label='Row number']")
    await page.keyboard.down("Control")
    await page.keyboard.press("KeyA")
    await page.keyboard.up("Control")
    await page.keyboard.type("1.5")
    await page.keyboard.press("Enter")
    const bad = await page.$eval("[role=alert]", (el) => el.textContent?.trim() ?? "")
    if (!bad.includes("not a whole row number")) fail(`052 fraction ${bad}`)
    await shot(page, `052-${width}-error`)
    await gate(page, `052 ${width} error`)
    await page.close()
  }

  for (const width of [1280, 390]) {
    const page = await open("designs/073-upload-lanes/dist/index.html", width, 900)
    await shot(page, `073-${width}-default`)
    await gate(page, `073 ${width} default`)
    const idleCancel = await page.$$eval("button", (buttons) => buttons.filter((button) => button.textContent?.trim() === "Cancel").every((button) => button.disabled))
    if (!idleCancel) fail(`073 cancel enabled while idle ${width}`)
    const titles = await page.$$eval("h2", (nodes) => nodes.map((node) => node.textContent?.trim()))
    if (!titles.includes("Concurrent")) fail(`073 titles ${titles.join(",")}`)
    const switchButton = await page.evaluateHandle(() =>
      [...document.querySelectorAll("section")].find((section) => section.querySelector("h2")?.textContent === "Switch")?.querySelector("button")
    )
    await switchButton.click()
    await new Promise((r) => setTimeout(r, 40))
    const early = await page.evaluate(() => {
      const section = [...document.querySelectorAll("section")].find((item) => item.querySelector("h2")?.textContent === "Switch")
      return [...section.querySelectorAll("li")].map((item) => item.textContent?.trim())
    })
    log(`073 switch early ${width} ${early.join(" | ")}`)
    if (early.some((line) => line?.includes("Cancelled"))) fail(`073 switch cancelled at start ${early.join("|")}`)
    await shot(page, `073-${width}-switch-start`)
    await new Promise((r) => setTimeout(r, 2200))
    const done = await page.evaluate(() => {
      const section = [...document.querySelectorAll("section")].find((item) => item.querySelector("h2")?.textContent === "Switch")
      return section.querySelector("[role=status]")?.textContent?.trim() ?? ""
    })
    log(`073 switch done ${width} ${done}`)
    if (done !== "2 cancelled, 1 done") fail(`073 switch summary ${done}`)
    await shot(page, `073-${width}-switch-done`)
    await page.close()
  }

  for (const width of [1280, 390]) {
    const live = await open("designs/079-launch-page/dist/index.html", width, 800)
    await shot(live, `079-${width}-live`)
    const cue = await live.$eval(".live-cue", (el) => getComputedStyle(el).display)
    const label = await live.$eval("#launch-count", (el) => el.textContent?.trim())
    const gap = await live.evaluate(() => {
      const output = document.querySelector(".output")
      const row = document.querySelector(".live-only")
      return Math.round(row.getBoundingClientRect().top - output.getBoundingClientRect().bottom)
    })
    log(`079 live ${width} cue ${cue} label ${label} gap ${gap}`)
    if (cue === "none" || label !== "Launch count" || gap < 12) fail(`079 live ${width} cue ${cue} gap ${gap}`)
    await gate(live, `079 ${width} live`)
    await live.close()
    const off = await open("designs/079-launch-page/dist/index.html", width, 800, { js: false })
    await shot(off, `079-${width}-noscript`)
    const hidden = await off.evaluate(() => {
      const row = document.querySelector(".live-only")
      const note = document.querySelector(".noscript")
      return { row: row ? getComputedStyle(row).display : "missing", note: note?.textContent?.includes("JavaScript") ?? false }
    })
    log(`079 off ${width} ${JSON.stringify(hidden)}`)
    if (hidden.row !== "none" || !hidden.note) fail(`079 noscript ${width} ${JSON.stringify(hidden)}`)
    await off.close()
  }

  const libraryAxe = []
  for (const scheme of ["dark", "light"]) {
    for (const width of [390, 768, 1024, 1100, 1280]) {
      const page = await open("designs/083-checkout-timeline/dist/index.html", width, 800, { scheme, wait: 700 })
      await page.evaluate(() => localStorage.clear())
      await page.reload({ waitUntil: "load" })
      await new Promise((r) => setTimeout(r, 700))
      const hits = await covered(page)
      log(`083 covered ${scheme} ${width} open ${JSON.stringify(hits)}`)
      if (hits.length > 0) fail(`083 covered ${scheme} ${width} open ${hits.join(",")}`)
      const panel = await inspectorFrame(page)
      let panelBg = "missing"
      if (panel) {
        panelBg = await panel.evaluate(() => getComputedStyle(document.querySelector(".panel") || document.body).backgroundColor)
        const inner = await axeOf(panel, `083 inspector-inner ${scheme} ${width}`)
        if (inner.length > 0) libraryAxe.push({ scheme, width, state: "open", inner })
      }
      log(`083 panel ${scheme} ${width} ${panelBg}`)
      if (panelBg.includes("255, 255, 255") || panelBg === "rgb(255, 255, 255)") fail(`083 light panel ${scheme} ${width} ${panelBg}`)
      if (width === 390 || width === 1280) {
        await shot(page, `083-${scheme}-${width}-open`)
        await gate(page, `083 ${scheme} ${width} open`)
      }
      await page.click("[aria-label='More']")
      await new Promise((r) => setTimeout(r, 150))
      const afterMore = await covered(page)
      if (afterMore.length > 0) fail(`083 covered ${scheme} ${width} more ${afterMore.join(",")}`)
      if (width === 390) await shot(page, `083-${scheme}-390-more`)
      if (panel) {
        await panel.evaluate(() => {
          const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.trim() === "Time travel")
          button?.click()
        })
        await new Promise((r) => setTimeout(r, 250))
        const traveling = await covered(page)
        log(`083 covered ${scheme} ${width} travel ${JSON.stringify(traveling)}`)
        if (traveling.length > 0) fail(`083 covered ${scheme} ${width} travel ${traveling.join(",")}`)
        if (width === 390) await shot(page, `083-${scheme}-390-travel`)
        await panel.evaluate(() => {
          const button = document.querySelector("[aria-label='Resume the live page']")
          if (button instanceof HTMLElement) button.click()
        })
        await new Promise((r) => setTimeout(r, 250))
        const resumed = await covered(page)
        if (resumed.length > 0) fail(`083 covered ${scheme} ${width} resume ${resumed.join(",")}`)
        if (width === 390) await shot(page, `083-${scheme}-390-resume`)
      }
      await page.click("#promo-code", { clickCount: 3 })
      await page.keyboard.type("SAMPLE10")
      await page.click("button::-p-text(Apply)")
      await new Promise((r) => setTimeout(r, 80))
      const codeError = await page.$eval("#promo-error", (el) => el.textContent?.trim() ?? "").catch(() => "")
      if (codeError !== "Code SAMPLE10 isn't valid") fail(`083 code ${scheme} ${width} ${codeError}`)
      if (width === 1280 && scheme === "dark") {
        const gap = await page.evaluate(() => {
          const row = document.querySelector(".controls .row")
          const code = document.querySelector(".code")
          return Math.round(code.getBoundingClientRect().top - row.getBoundingClientRect().bottom)
        })
        log(`083 qty-code gap ${gap}`)
        if (gap < 8) fail(`083 qty-code gap ${gap}`)
        await shot(page, "083-1280-error")
        await gate(page, "083 1280 error")
      }
      if (width === 390 && scheme === "dark") await shot(page, "083-390-error")
      await page.close()
    }
  }
  writeFileSync(resolve(out, "083-library-axe.json"), JSON.stringify(libraryAxe, null, 2))
  log(`083 library axe groups ${libraryAxe.length}`)

  for (const width of [1280, 390]) {
    const page = await open("designs/087-cart-story/dist/index.html", width, 800)
    await shot(page, `087-${width}-empty`)
    const empty = await page.$eval(".empty", (el) => el.textContent?.trim() ?? "")
    if (empty !== "Your cart is empty.") fail(`087 empty ${empty}`)
    const placeDisabled = await page.$eval("button.primary", (el) => el.disabled)
    const removeDisabled = await page.$$eval("button", (buttons) => buttons.find((button) => button.textContent?.trim() === "Remove mug")?.disabled)
    if (!placeDisabled || !removeDisabled) fail(`087 empty buttons place ${placeDisabled} remove ${removeDisabled}`)
    await gate(page, `087 ${width} empty`)
    await page.click("button::-p-text(Add mug)")
    await page.click("button::-p-text(Add mug)")
    await page.click("button::-p-text(Add notebook)")
    await shot(page, `087-${width}-filled`)
    const total = await page.$eval("[role=status]", (el) => el.textContent?.trim() ?? "")
    if (!total.includes("$")) fail(`087 currency ${total}`)
    await page.click("button.primary")
    await new Promise((r) => setTimeout(r, 80))
    const receipt = await page.$eval(".card p", (el) => el.textContent?.trim() ?? "")
    log(`087 receipt ${width} ${receipt}`)
    if (receipt !== "Order placed: 2 × Sample mug, 1 × Sample notebook, total $32.00") fail(`087 receipt ${receipt}`)
    await shot(page, `087-${width}-placed`)
    await gate(page, `087 ${width} placed`)
    await page.click("button::-p-text(Start a new order)")
    await shot(page, `087-${width}-restart`)
    await page.close()
  }

  for (const width of [1280, 390]) {
    const page = await open("designs/118-cart-hosts/dist/index.html", width, 800)
    await shot(page, `118-${width}-empty`)
    const empty = await page.$eval(".empty", (el) => el.textContent?.trim() ?? "")
    if (empty !== "Your cart is empty.") fail(`118 empty ${empty}`)
    await gate(page, `118 ${width} empty`)
    await page.click("[data-action=add-mug]")
    await page.click("[data-action=add-notebook]")
    await page.click("[data-action=place]")
    const receipt = await page.$eval(".card p", (el) => el.textContent?.trim() ?? "")
    if (!receipt.startsWith("Order placed:") || !receipt.includes("$")) fail(`118 receipt ${receipt}`)
    await shot(page, `118-${width}-placed`)
    await gate(page, `118 ${width} placed`)
    await page.close()
    const player = await open(width === 1280 ? "designs/092-task-board/player.html" : "designs/092-task-board/player.html", width, 800)
    await shot(player, `092-player-${width}`)
    const fit = await player.evaluate(() => {
      const pre = document.querySelector("#frame")
      const stage = document.querySelector("#stage")
      const rect = pre.getBoundingClientRect()
      const box = stage.getBoundingClientRect()
      return { overflow: rect.right > box.right + 2 || rect.bottom > box.bottom + 2, tab: stage.getAttribute("tabindex"), label: stage.getAttribute("aria-label") }
    })
    log(`092 player ${width} ${JSON.stringify(fit)}`)
    if (fit.overflow || fit.tab !== "0" || !fit.label) fail(`092 player ${width} ${JSON.stringify(fit)}`)
    await gate(player, `092 player ${width}`)
    await player.click("button::-p-text(wide)")
    await new Promise((r) => setTimeout(r, 50))
    await shot(player, `092-player-${width}-wide`)
    const wideFit = await player.evaluate(() => {
      const pre = document.querySelector("#frame").getBoundingClientRect()
      const stage = document.querySelector("#stage").getBoundingClientRect()
      return pre.right > stage.right + 2 || pre.bottom > stage.bottom + 2
    })
    if (wideFit) fail(`092 player wide overflows ${width}`)
    await player.close()
    const cartPlayer = await open("designs/118-cart-hosts/player.html", width, 800)
    await shot(cartPlayer, `118-player-${width}`)
    await gate(cartPlayer, `118 player ${width}`)
    const cartFit = await cartPlayer.evaluate(() => {
      const pre = document.querySelector("#frame").getBoundingClientRect()
      const stage = document.querySelector("#stage").getBoundingClientRect()
      return pre.right > stage.right + 2 || pre.bottom > stage.bottom + 2
    })
    if (cartFit) fail(`118 player overflows ${width}`)
    await cartPlayer.click("button::-p-text(wide)")
    await shot(cartPlayer, `118-player-${width}-wide`)
    await cartPlayer.close()
  }

  log(`failures ${failures.length}`)
  writeFileSync(resolve(out, "notes.txt"), notes.join("\n"))
  if (failures.length > 0) {
    writeFileSync(resolve(out, "failures.txt"), failures.join("\n"))
    process.exitCode = 1
  }
} finally {
  await browser.close()
}
