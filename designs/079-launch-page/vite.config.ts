/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { plugin as htmlServer } from "effect/ui/html/HtmlServerVite"
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import { bannerPlugin } from "../banner-plugin.ts"

export default defineConfig({
  plugins: [
    bannerPlugin(),
    htmlServer({ entry: "/entry.server.ts" }),
    viteSingleFile()
  ],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    modulePreload: false
  }
})
