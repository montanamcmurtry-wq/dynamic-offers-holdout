#!/usr/bin/env bash
# SessionStart hook: run full environment verification and create sentinel on success.
set -uo pipefail

# Read stdin JSON and extract session_id
INPUT=$(cat)
SESSION_ID=$(echo "$INPUT" | grep -o '"session_id":"[^"]*"' | head -1 | sed 's/"session_id":"//;s/"//')
SENTINEL="/tmp/.claude-deps-verified-${SESSION_ID:-default}"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
VERIFY_SCRIPT="$SCRIPT_DIR/verify-env.sh"

# Run the full diagnostic
OUTPUT=$(bash "$VERIFY_SCRIPT" 2>/dev/null)

# If any checks failed, output warning context (plain text for SessionStart)
if echo "$OUTPUT" | grep -q '"status":"fail"'; then
  echo "WARNING: Development environment is not properly configured. Run /dev-doctor for details."
else
  # All checks passed — create sentinel file
  touch "$SENTINEL"
fi

exit 0
