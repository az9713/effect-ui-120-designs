/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import type { Plugin } from "vite"

export const bannerText = `<!--
Effect UI — MIT License
Copyright (c) 2023 Effectful Technologies Inc
Independent design, not an official Effect design.
-->
`

export function bannerPlugin(): Plugin {
  return {
    name: "effect-ui-banner",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (html.includes("Copyright (c) 2023 Effectful Technologies Inc")) return html
        return bannerText + html
      }
    }
  }
}
