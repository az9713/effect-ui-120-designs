/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
/// <reference types="effect/ui/html/HtmlServerViteDocument" />
import { Effect } from "effect"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { HtmlServer } from "effect/ui/html"
import { document } from "virtual:effect/ui/document"
import { ShippedResults } from "./Releases.ts"

export default HttpRouter.add("GET", "/", () =>
  HtmlServer.renderToHtml(ShippedResults, {}).pipe(
    Effect.map((page) => HttpServerResponse.html(document(page)))
  )
)

export const prerender = ["/"]
