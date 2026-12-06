import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "happy-dom",
    include: ["designs/**/*.story.test.ts", "designs/**/*.play.test.ts"]
  }
})
