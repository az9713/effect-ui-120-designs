/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import { bannerPlugin } from "./banner-plugin.ts"

export default defineConfig({
  plugins: [bannerPlugin(), viteSingleFile()],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    modulePreload: false
  }
})
