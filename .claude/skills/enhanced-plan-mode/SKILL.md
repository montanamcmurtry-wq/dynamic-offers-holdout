---
name: enhanced-plan-mode
description: Run a detailed user interview before proposing an implementation plan.
when_to_use: Invoke immediately whenever plan mode is active, or when phrases like "enter plan mode", "let's plan", or the EnterPlanMode tool is used. If plan mode is on and this skill has not yet run this turn, run it now.
user-invocable: false
effort: max
allowed-tools: AskUserQuestion
---

Interview me in detail using the AskUserQuestion tool.

Ask about technical implementation, UI/UX, edge cases, concerns, and tradeoffs. Don't ask obvious questions, dig into the hard parts I might not have considered.

Keep interviewing until we've covered everything, then present your plan.