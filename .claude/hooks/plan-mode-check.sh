#!/usr/bin/env bash
# UserPromptSubmit hook: when plan mode is active, force invocation of the
# enhanced-plan-mode skill before Claude responds.
set -uo pipefail

INPUT=$(cat)
MODE=$(printf '%s' "$INPUT" | jq -r '.permission_mode // empty' 2>/dev/null)

if [ "$MODE" = "plan" ]; then
  cat <<'EOF'
{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"Plan mode is active. You MUST invoke the `enhanced-plan-mode` skill via the Skill tool before doing anything else this turn. Do not begin planning, exploring, or answering until that skill has been called."}}
EOF
fi

exit 0
