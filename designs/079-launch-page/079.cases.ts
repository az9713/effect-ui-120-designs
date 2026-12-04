/**
 * Effect UI — MIT License
 * Copyright (c) 2023 Effectful Technologies Inc
 * Independent design, not an official Effect design.
 */
import { Case } from "effect/ui/testing"
import { LaunchPage, Message } from "./Launch.ts"

export const LaunchCases = Case.make(LaunchPage, {
  prerendered: {},
  incremented: { messages: [Message.ClickedIncrement(), Message.ClickedIncrement()] },
  reset: {
    model: { count: 4 },
    messages: [Message.ClickedReset()]
  }
})
