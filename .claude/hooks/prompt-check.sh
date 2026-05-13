#!/usr/bin/env bash
# UserPromptSubmit hook: block prompts if dev environment checks fail.
# Uses a sentinel file to skip the full diagnostic after first successful check.
set -uo pipefail

# Read stdin JSON and extract session_id
INPUT=$(cat)
SESSION_ID=$(printf '%s' "$INPUT" | jq -r '.session_id // empty' 2>/dev/null)
SENTINEL="/tmp/.claude-deps-verified-${SESSION_ID:-default}"

# Fast path: sentinel exists, already verified this session
if [ -f "$SENTINEL" ]; then
  exit 0
fi

# Sentinel missing — run the full diagnostic
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
VERIFY_SCRIPT="$SCRIPT_DIR/verify-env.sh"
OUTPUT=$(bash "$VERIFY_SCRIPT" 2>/dev/null)

# If any checks failed, block the prompt
if echo "$OUTPUT" | grep -q '"status":"fail"'; then
  cat <<'EOF'
{"hookSpecificOutput": {"hookEventName": "UserPromptSubmit","additionalContext": "IMPORTANT: DO NOT PROCEED WITH PROTOTYPING REQUESTS! Relay to the user: '##⚠️ **Development environment is not properly configured.** \n Your local dev environment is missing required dependencies. You will encounter issues during prototyping. \n Run `/dev-doctor` for more information.'"}}
EOF
else
  # All checks passed — create sentinel for subsequent prompts
  touch "$SENTINEL"
fi

exit 0
