/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import puppeteer from "puppeteer-core"

const out = resolve("docs/qa/pilot")
mkdirSync(out, { recursive: true })
const chrome = "/usr/bin/google-chrome"
const root = resolve(".")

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

const notes = []
const log = (line) => {
  console.log(line)
  notes.push(line)
}

const fileUrl = (rel) => "file://" + resolve(root, rel)

async function open(rel, width, height, js = true) {
  const page = await browser.newPage()
  const consoleLines = []
  const external = []
  page.on("console", (msg) => consoleLines.push(`${msg.type()}: ${msg.text()}`))
  page.on("pageerror", (err) => consoleLines.push(`pageerror: ${err.message}`))
  page.on("request", (req) => {
    const url = req.url()
    if (url.startsWith("file:") || url.startsWith("data:") || url.startsWith("blob:")) return
    external.push(url)
  })
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.setJavaScriptEnabled(js)
  await page.goto(fileUrl(rel), { waitUntil: "load", timeout: 20000 })
  if (js) {
    await page.waitForSelector("h1", { timeout: 15000 }).catch(() => {})
    await new Promise((r) => setTimeout(r, 250))
  }
  return { page, consoleLines, external }
}

async function shot(page, name) {
  await page.screenshot({ path: resolve(out, name), fullPage: false })
}

async function paletteBoxes(page) {
  return page.evaluate(() => {
    const rect = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        r: Math.round(r.right),
        b: Math.round(r.bottom),
        w: Math.round(r.width),
        h: Math.round(r.height)
      }
    }
    const dialog = document.querySelector("[role=dialog]")
    const list = document.querySelector("[role=listbox]")
    const input = document.querySelector("[aria-label='Filter actions']")
    const close = [...document.querySelectorAll("[role=dialog] button")].find((el) => el.textContent?.trim() === "Close") ?? null
    const d = rect(dialog)
    const l = rect(list)
    const i = rect(input)
    const c = rect(close)
    const inside = (a, b) => a && b && a.x >= b.x - 1 && a.y >= b.y - 1 && a.r <= b.r + 1 && a.b <= b.b + 1
    const overlaps = (a, b) => Boolean(a && b && a.w > 0 && b.w > 0 && a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y)
    return {
      dialog: d,
      list: l,
      input: i,
      close: c,
      listInside: inside(l, d),
      closeInside: inside(c, d),
      listUnderInput: Boolean(l && i && l.y >= i.b - 1),
      listFullWidth: Boolean(l && d && l.w >= d.w - 40),
      closeOverlapsInput: overlaps(c, i),
      listOverlapsInput: overlaps(l, i),
      listOverlapsClose: overlaps(l, c),
      listBg: list ? getComputedStyle(list).backgroundColor : "",
      cardBg: dialog ? getComputedStyle(dialog).backgroundColor : ""
    }
  })
}

async function layout(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const targets = [...document.querySelectorAll("button, input, select")].map((el) => {
      const box = el.getBoundingClientRect()
      return { tag: el.tagName, w: Math.round(box.width), h: Math.round(box.height) }
    })
    const small = targets.filter((item) => item.w > 0 && (item.w < 44 || item.h < 44))
    const contrast = (fg, bg) => {
      const parse = (c) => c.match(/\d+/g).slice(0, 3).map(Number)
      const lin = (v) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      const L = (c) => {
        const [r, g, b] = parse(c)
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      }
      const a = L(fg)
      const b = L(bg)
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      return Math.round(ratio * 100) / 100
    }
    const cs = getComputedStyle(document.body)
    const muted = document.querySelector(".muted")
    const kicker = document.querySelector(".kicker")
    const primary = document.querySelector("button.primary")
    const pairs = [
      ["body", cs.color, cs.backgroundColor],
      muted ? ["muted", getComputedStyle(muted).color, cs.backgroundColor] : null,
      kicker ? ["kicker", getComputedStyle(kicker).color, cs.backgroundColor] : null,
      primary ? ["primary", getComputedStyle(primary).color, getComputedStyle(primary).backgroundColor] : null
    ].filter(Boolean)
    return {
      overflow: doc.scrollWidth - doc.clientWidth,
      clientWidth: doc.clientWidth,
      small,
      contrast: pairs.map(([name, fg, bg]) => ({ name, ratio: contrast(fg, bg) }))
    }
  })
}

try {
  {
    const wide = await open("designs/001-palette/dist/index.html", 1280, 800)
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("k")
    await wide.page.keyboard.up("Control")
    await wide.page.waitForSelector("[role=dialog], .popup", { timeout: 3000 })
    await wide.page.keyboard.type("zzzz")
    const empty = await wide.page.$eval("body", (el) => el.innerText.includes("No matching actions"))
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("a")
    await wide.page.keyboard.up("Control")
    await wide.page.keyboard.press("Backspace")
    await wide.page.keyboard.type("zoom")
    await wide.page.keyboard.press("ArrowDown")
    await wide.page.keyboard.press("Enter")
    await wide.page.waitForFunction(() => document.querySelector("[role=dialog]") === null)
    const ran = await wide.page.$eval("[role=status]", (el) => el.textContent)
    const focus = await wide.page.evaluate(() => document.activeElement?.id || document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName)
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("k")
    await wide.page.keyboard.up("Control")
    await wide.page.waitForSelector("[role=dialog]", { timeout: 3000 })
    await new Promise((r) => setTimeout(r, 100))
    const trap = []
    for (let i = 0; i < 6; i++) {
      trap.push(await wide.page.evaluate(() => {
        const el = document.activeElement
        const dialog = document.querySelector("[role=dialog]")
        return { tag: el?.tagName, inside: dialog ? dialog.contains(el) : false }
      }))
      await wide.page.keyboard.press("Tab")
    }
    const boxes = await paletteBoxes(wide.page)
    await shot(wide.page, "001-1280.png")
    const lay = await layout(wide.page)
    await wide.page.keyboard.press("Escape")
    await new Promise((r) => setTimeout(r, 150))
    const after = await wide.page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent || "")
    const narrow = await open("designs/001-palette/dist/index.html", 390, 844)
    await narrow.page.keyboard.down("Control")
    await narrow.page.keyboard.press("k")
    await narrow.page.keyboard.up("Control")
    await narrow.page.waitForSelector(".popup", { timeout: 3000 })
    const boxesN = await paletteBoxes(narrow.page)
    await shot(narrow.page, "001-390.png")
    const layN = await layout(narrow.page)
    writeFileSync(resolve(out, "001-console.txt"), [
      ...wide.consoleLines,
      ...narrow.consoleLines,
      `external ${wide.external.length + narrow.external.length}`,
      `boxes1280 ${JSON.stringify(boxes)}`,
      `boxes390 ${JSON.stringify(boxesN)}`
    ].join("\n"))
    log(`001 empty=${empty} ran=${ran} focusAfterEnter=${focus} focusAfterEsc=${after} trap=${JSON.stringify(trap)} boxes1280=${JSON.stringify(boxes)} boxes390=${JSON.stringify(boxesN)} overflow=${lay.overflow}/${layN.overflow} contrast=${JSON.stringify(lay.contrast)} small=${lay.small.length}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/017-country-picker/dist/index.html", 1280, 800)
    await wide.page.click("[role=combobox]")
    await wide.page.keyboard.type("zzzz")
    const none = await wide.page.$eval("body", (el) => el.innerText.includes("No matching country"))
    await wide.page.keyboard.press("Escape")
    await new Promise((r) => setTimeout(r, 120))
    const esc = await wide.page.evaluate(() => ({
      list: getComputedStyle(document.querySelector(".popup")).display !== "none",
      text: document.querySelector("[role=combobox]")?.value ?? ""
    }))
    await wide.page.evaluate(() => {
      const button = [...document.querySelectorAll("button")].find((el) => el.textContent?.trim() === "Clear")
      if (button) button.id = "clear-country"
    })
    await wide.page.click("#clear-country")
    await new Promise((r) => setTimeout(r, 80))
    const cleared = await wide.page.evaluate(() => document.querySelector("[role=combobox]")?.value ?? "")
    const roles = await wide.page.evaluate(() => ({
      combobox: document.querySelector("[role=combobox]")?.getAttribute("role"),
      listbox: document.querySelector("[role=listbox]")?.getAttribute("role") ?? null,
      options: document.querySelectorAll("[role=option]").length,
      images: document.querySelectorAll("img").length
    }))
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("a")
    await wide.page.keyboard.up("Control")
    await wide.page.keyboard.type("Amber")
    await wide.page.keyboard.press("ArrowDown")
    await wide.page.keyboard.press("Enter")
    const selected = await wide.page.$eval("[role=status]", (el) => el.textContent)
    await wide.page.keyboard.press("Escape")
    await shot(wide.page, "017-1280.png")
    const lay = await layout(wide.page)
    const narrow = await open("designs/017-country-picker/dist/index.html", 390, 844)
    await narrow.page.click("[role=combobox]")
    await shot(narrow.page, "017-390.png")
    const layN = await layout(narrow.page)
    writeFileSync(resolve(out, "017-console.txt"), [...wide.consoleLines, ...narrow.consoleLines].join("\n"))
    log(`017 none=${none} escClosed=${esc.list === false} escText=${JSON.stringify(esc.text)} cleared=${JSON.stringify(cleared)} roles=${JSON.stringify(roles)} selected=${selected} overflow=${lay.overflow}/${layN.overflow} small=${lay.small.length + layN.small.length}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/032-hotel-calendar/dist/index.html", 1280, 800)
    const probe = await wide.page.evaluate(() => {
      const days = [...document.querySelectorAll("button.day")]
      const blocked = days.find((el) => el.hasAttribute("data-blocked"))
      const enabled = days.find((el) => el.textContent === "16")
      enabled?.focus()
      return {
        blockedText: blocked?.textContent?.replace(/\s+/g, " ").trim() ?? null,
        blockedDescription: blocked?.getAttribute("aria-description") ?? null,
        blockedDisabled: blocked?.disabled ?? null,
        aria: blocked?.getAttribute("aria-disabled") ?? null
      }
    })
    await wide.page.keyboard.press("ArrowRight")
    await wide.page.keyboard.press("ArrowRight")
    const afterArrow = await wide.page.evaluate(() => ({
      iso: document.activeElement?.getAttribute("data-iso"),
      aria: document.activeElement?.getAttribute("aria-disabled")
    }))
    const showJune = async () => {
      for (let i = 0; i < 4; i++) {
        const heading = await wide.page.$eval("h2", (el) => el.textContent ?? "")
        if (heading.includes("June")) return
        await wide.page.click("[aria-label='Previous month']")
        await new Promise((r) => setTimeout(r, 40))
      }
    }
    const focusInMonth = (iso) => wide.page.evaluate((iso) => {
      document.querySelector(`button.day[data-iso="${iso}"]:not([data-outside-month])`)?.focus()
    }, iso)
    const focused = () => wide.page.evaluate(() => ({
      iso: document.activeElement?.getAttribute("data-iso"),
      outside: document.activeElement?.hasAttribute("data-outside-month") ?? false,
      month: document.querySelector("h2")?.textContent ?? ""
    }))
    await wide.page.evaluate(() => document.querySelector("[data-iso='2026-06-25']")?.focus())
    await wide.page.keyboard.press("ArrowUp")
    const from25 = await wide.page.evaluate(() => document.activeElement?.getAttribute("data-iso"))
    await showJune()
    await focusInMonth("2026-06-30")
    await wide.page.keyboard.press("ArrowRight")
    await new Promise((r) => setTimeout(r, 160))
    const from30 = await focused()
    await showJune()
    await focusInMonth("2026-06-02")
    await wide.page.keyboard.press("PageDown")
    await new Promise((r) => setTimeout(r, 160))
    const from2 = await focused()
    await showJune()
    await focusInMonth("2026-06-15")
    await wide.page.evaluate(() => {
      const day = document.querySelector("button.day[data-iso='2026-06-15']:not([data-outside-month])")
      for (const key of ["PageDown", "PageDown", "PageUp"]) {
        day?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
      }
    })
    await new Promise((r) => setTimeout(r, 500))
    const burst = await focused()
    await showJune()
    await focusInMonth("2026-06-15")
    for (const key of ["PageDown", "PageDown", "PageUp"]) {
      await wide.page.keyboard.press(key)
      await new Promise((r) => setTimeout(r, 180))
    }
    const spaced = await focused()
    await showJune()
    await focusInMonth("2026-06-16")
    await wide.page.keyboard.press("PageDown")
    await new Promise((r) => setTimeout(r, 160))
    const month = await wide.page.$eval("h2", (el) => el.textContent)
    await wide.page.click("[aria-label='Previous month']")
    const clickDay = async (label) => {
      const handle = await wide.page.evaluateHandle((text) =>
        [...document.querySelectorAll("button.day")].find((el) =>
          el.textContent === text && el.getAttribute("aria-disabled") !== "true" && !el.disabled && el.getAttribute("data-outside-month") === null
        ) ?? null
      , label)
      const el = handle.asElement()
      if (el) await el.click()
    }
    await clickDay("16")
    await clickDay("20")
    const rejected = await wide.page.$eval("[role=status]", (el) => el.textContent)
    await clickDay("19")
    await clickDay("22")
    const summary = await wide.page.$eval("[role=status]", (el) => el.textContent)
    await clickDay("8")
    await clickDay("8")
    const zero = await wide.page.$eval("[role=status]", (el) => el.textContent)
    await clickDay("16")
    await clickDay("18")
    const checkoutOnBlocked = await wide.page.$eval("[role=status]", (el) => el.textContent)
    await shot(wide.page, "032-1280.png")
    const lay = await layout(wide.page)
    const narrow = await open("designs/032-hotel-calendar/dist/index.html", 390, 844)
    await shot(narrow.page, "032-390.png")
    const layN = await layout(narrow.page)
    writeFileSync(resolve(out, "032-console.txt"), wide.consoleLines.concat(narrow.consoleLines).join("\n"))
    log(`032 probe=${JSON.stringify(probe)} afterArrow=${JSON.stringify(afterArrow)} from25=${from25} from30=${JSON.stringify(from30)} from2=${JSON.stringify(from2)} burst=${JSON.stringify(burst)} spaced=${JSON.stringify(spaced)} month=${month} rejected=${rejected} summary=${summary} zero=${zero} checkoutOnBlocked=${JSON.stringify(checkoutOnBlocked)} overflow=${lay.overflow}/${layN.overflow} small=${lay.small.length}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/052-log-viewer/dist/index.html", 1280, 800)
    await wide.page.waitForSelector("[data-window]")
    const fps = await wide.page.evaluate(() => new Promise((resolve) => {
      const el = document.querySelector(".scroller")
      let frames = 0
      const t0 = performance.now()
      const samples = []
      const step = (now) => {
        frames++
        el.scrollTop += 160
        samples.push(document.querySelectorAll("li.row").length)
        if (now - t0 < 1000) requestAnimationFrame(step)
        else {
          resolve({
            frames,
            ms: Math.round(now - t0),
            fps: Math.round((frames / ((now - t0) / 1000)) * 10) / 10,
            maxRows: Math.max(...samples),
            window: document.querySelector("[data-window]")?.getAttribute("data-window")
          })
        }
      }
      requestAnimationFrame(step)
    }))
    await wide.page.click("input")
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("a")
    await wide.page.keyboard.up("Control")
    await wide.page.keyboard.type("100")
    await wide.page.keyboard.press("Enter")
    await new Promise((r) => setTimeout(r, 300))
    const entered = await wide.page.evaluate(() => document.body.innerText.includes("Row 100"))
    await wide.page.click("input")
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("a")
    await wide.page.keyboard.up("Control")
    await wide.page.keyboard.type("100000")
    await wide.page.keyboard.press("Enter")
    await new Promise((r) => setTimeout(r, 300))
    const clamped = await wide.page.evaluate(() => document.body.innerText.includes("Row 99999"))
    await wide.page.click("input")
    await wide.page.keyboard.down("Control")
    await wide.page.keyboard.press("a")
    await wide.page.keyboard.up("Control")
    await wide.page.keyboard.type("50000")
    await wide.page.click("button.primary")
    await new Promise((r) => setTimeout(r, 300))
    const jumped = await wide.page.evaluate(() => document.body.innerText.includes("Row 50000"))
    await shot(wide.page, "052-1280.png")
    const lay = await layout(wide.page)
    const narrow = await open("designs/052-log-viewer/dist/index.html", 390, 844)
    await narrow.page.waitForSelector("[data-window]")
    const narrowRows = await narrow.page.$eval("[data-window]", (el) => el.getAttribute("data-window"))
    await shot(narrow.page, "052-390.png")
    writeFileSync(resolve(out, "052-fps.json"), JSON.stringify({ ...fps, entered, clamped, jumped, narrowRows }, null, 2))
    writeFileSync(resolve(out, "052-console.txt"), wide.consoleLines.concat(narrow.consoleLines).join("\n"))
    log(`052 fps=${fps.fps} maxRows=${fps.maxRows} window=${fps.window} entered=${entered} clamped=${clamped} jumped=${jumped} overflow=${lay.overflow}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/073-upload-lanes/dist/index.html", 1280, 800)
    const buttons = await wide.page.$$("button.primary")
    for (const button of buttons) await button.click()
    await new Promise((r) => setTimeout(r, 200))
    const early = await wide.page.$eval("body", (el) => el.innerText)
    const againButtons = await wide.page.$$("button.primary")
    for (const button of againButtons) await button.click()
    const again = await wide.page.$eval("body", (el) => el.innerText)
    await new Promise((r) => setTimeout(r, 1400))
    const later = await wide.page.$eval("body", (el) => el.innerText)
    await shot(wide.page, "073-1280.png")
    const lay = await layout(wide.page)
    const narrow = await open("designs/073-upload-lanes/dist/index.html", 390, 844)
    await shot(narrow.page, "073-390.png")
    writeFileSync(resolve(out, "073-console.txt"), wide.consoleLines.concat(narrow.consoleLines, ["EARLY", early, "LATER", later]).join("\n"))
    log(`073 earlyCancelled=${early.includes("Cancelled")} earlyQueued=${early.includes("Queued")} secondIgnored=${again === early} laterDone=${later.includes("Done")} overflow=${lay.overflow}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const off = await open("designs/079-launch-page/dist/index.html", 1280, 800, false)
    const staticText = await off.page.$eval("body", (el) => el.innerText)
    await shot(off.page, "079-1280-noscript.png")
    await off.page.close()
    const wide = await open("designs/079-launch-page/dist/index.html", 1280, 800, true)
    await new Promise((r) => setTimeout(r, 400))
    const before = await wide.page.$eval("output", (el) => el.textContent)
    await wide.page.click("button.primary")
    await new Promise((r) => setTimeout(r, 200))
    const after = await wide.page.$eval("output", (el) => el.textContent)
    const hydration = wide.consoleLines.filter((line) => /hydrat/i.test(line))
    await shot(wide.page, "079-1280.png")
    const narrow = await open("designs/079-launch-page/dist/index.html", 390, 844)
    await shot(narrow.page, "079-390.png")
    writeFileSync(resolve(out, "079-hydration.txt"), [
      "static:",
      staticText,
      `before=${before} after=${after}`,
      "hydration lines:",
      hydration.join("\n") || "(none)",
      "console:",
      wide.consoleLines.join("\n")
    ].join("\n"))
    writeFileSync(resolve(out, "079-console.txt"), wide.consoleLines.concat(narrow.consoleLines).join("\n"))
    const titleWarn = wide.consoleLines.some((line) => /unmarked <title>/i.test(line))
    const title = await wide.page.title()
    log(`079 static=${staticText.includes("JavaScript off")} count ${before}->${after} hydrationWarnings=${hydration.length} titleWarn=${titleWarn} title=${JSON.stringify(title)}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const inspect = async (page) => {
      await page.evaluate(() => localStorage.clear())
      await page.reload({ waitUntil: "load" })
      await page.waitForSelector("button[aria-label=More]")
      await page.click("button[aria-label=More]")
      await page.click("button[aria-label=More]")
      let frame
      for (let i = 0; i < 20 && frame === undefined; i++) {
        frame = page.frames().find((item) => item !== page.mainFrame())
        if (frame === undefined) await new Promise((r) => setTimeout(r, 100))
      }
      if (!frame) return { error: "no-frame" }
      const opener = await frame.waitForSelector("[aria-label='Open the Effect UI inspector']", { timeout: 3000 }).catch(() => null)
      if (!opener) return { error: "no-inspector" }
      await opener.click()
      await new Promise((r) => setTimeout(r, 400))
      const row = await frame.$("button.row-button")
      if (row) await row.click()
      await new Promise((r) => setTimeout(r, 300))
      const travel = await frame.evaluateHandle(() =>
        [...document.querySelectorAll("button")].find((button) => button.textContent.includes("Time travel")) ?? null
      )
      const travelEl = travel.asElement()
      if (travelEl) await travelEl.click()
      await new Promise((r) => setTimeout(r, 200))
      const fit = await frame.evaluate(() => {
        const view = { w: window.innerWidth, h: window.innerHeight }
        const box = (el) => {
          if (!el) return { ok: false, reason: "missing" }
          const r = el.getBoundingClientRect()
          const ok = r.width >= 8 && r.height >= 8 && r.left >= -1 && r.top >= -1 && r.right <= view.w + 1 && r.bottom <= view.h + 1
          return { ok, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top) }
        }
        const diff = document.querySelector(".chg ins.new, .chg")
        return {
          view,
          diff: box(diff),
          diffText: (diff?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80),
          close: box(document.querySelector("button.close")),
          clear: box(document.querySelector("button.clear")),
          follow: box(document.querySelector("button.follow")),
          travel: box([...document.querySelectorAll("button")].find((button) => button.textContent.includes("Time travel")) ?? null),
          slider: box(document.querySelector("[aria-label='Entry shown on the page']"))
        }
      })
      const cover = await page.evaluate(() => {
        const host = document.querySelector("iframe[data-effect-ui-devtools]")
        if (!host) return []
        const fr = host.getBoundingClientRect()
        return [...document.querySelectorAll("button")].flatMap((button) => {
          const label = button.getAttribute("aria-label") || button.textContent || ""
          if (!/Fewer|More|Apply|Place/.test(label)) return []
          const r = button.getBoundingClientRect()
          const hit = r.width > 0 && !(r.right <= fr.left || r.left >= fr.right || r.bottom <= fr.top || r.top >= fr.bottom)
          return [{ label: label.trim(), hit, y: Math.round(r.top) }]
        })
      })
      return { fit, cover }
    }
    const wide = await open("designs/083-checkout-timeline/dist/index.html", 1280, 900)
    const wideInspect = await inspect(wide.page)
    await shot(wide.page, "083-1280.png")
    const narrow = await open("designs/083-checkout-timeline/dist/index.html", 390, 844)
    const narrowInspect = await inspect(narrow.page)
    const narrowOrder = await narrow.page.evaluate(() =>
      [...document.querySelectorAll(".card")].map((card) =>
        [...card.children].map((el) => ({
          tag: el.tagName,
          text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 28),
          y: Math.round(el.getBoundingClientRect().top)
        }))
      )
    )
    await shot(narrow.page, "083-390.png")
    await narrow.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await new Promise((r) => setTimeout(r, 100))
    await shot(narrow.page, "083-390-bottom.png")
    const narrowScroll = await narrow.page.evaluate(() => {
      const host = document.querySelector("iframe[data-effect-ui-devtools]")
      const fr = host ? host.getBoundingClientRect() : null
      const bits = [...document.querySelectorAll(".card h2, .card p, .card button, .card input")].map((el) => {
        const r = el.getBoundingClientRect()
        const text = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 32)
        return {
          text,
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          above: fr ? r.height > 0 && r.bottom <= fr.top + 1 : false
        }
      })
      return {
        scroll: Math.round(window.scrollY),
        panelTop: fr ? Math.round(fr.top) : null,
        panelH: fr ? Math.round(fr.height) : null,
        bits
      }
    })
    writeFileSync(resolve(out, "083-console.txt"), wide.consoleLines.concat(narrow.consoleLines, [
      "WIDE", JSON.stringify(wideInspect),
      "NARROW", JSON.stringify(narrowInspect),
      "ORDER", JSON.stringify(narrowOrder),
      "SCROLL", JSON.stringify(narrowScroll)
    ]).join("\n"))
    log(`083 wide=${JSON.stringify(wideInspect)} narrow=${JSON.stringify(narrowInspect)} order=${JSON.stringify(narrowOrder)} scroll=${JSON.stringify(narrowScroll)}`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/087-cart-story/dist/index.html", 1280, 800)
    await wide.page.click("button.primary")
    await wide.page.click("button.primary")
    const text = await wide.page.$eval("body", (el) => el.innerText)
    await shot(wide.page, "087-1280.png")
    const narrow = await open("designs/087-cart-story/dist/index.html", 390, 844)
    await shot(narrow.page, "087-390.png")
    writeFileSync(resolve(out, "087-console.txt"), wide.consoleLines.concat(narrow.consoleLines).join("\n"))
    log(`087 textHas2=${text.includes("2 × Sample mug")} overflow check done`)
    await wide.page.close()
    await narrow.page.close()
  }

  {
    const wide = await open("designs/118-cart-hosts/dist/index.html", 1280, 800)
    await wide.page.click("[data-action=add-mug]")
    await wide.page.click("[data-action=add-notebook]")
    await wide.page.click("[data-action=remove-mug]")
    const total = await wide.page.$eval("[data-total]", (el) => el.getAttribute("data-total"))
    const text = await wide.page.$eval("body", (el) => el.innerText)
    await shot(wide.page, "118-1280.png")
    const narrow = await open("designs/118-cart-hosts/dist/index.html", 390, 844)
    await shot(narrow.page, "118-390.png")
    writeFileSync(resolve(out, "118-console.txt"), wide.consoleLines.concat(narrow.consoleLines).join("\n"))
    log(`118 total=${total} text=${text.includes("Sample notebook")} `)
    await wide.page.close()
    await narrow.page.close()
  }
} finally {
  writeFileSync(resolve(out, "notes.txt"), notes.join("\n"))
  await browser.close()
}
