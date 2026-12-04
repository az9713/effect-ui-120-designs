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
import { LaunchPage } from "./Launch.ts"

export default HttpRouter.add("GET", "/", () =>
  HtmlServer.renderToHtml(LaunchPage, {}).pipe(
    Effect.map((page) => HttpServerResponse.html(document(page)))
  )
)

export const prerender = ["/"]
