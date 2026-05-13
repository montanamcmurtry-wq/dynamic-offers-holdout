#!/bin/bash
INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')
CWD=$(echo "$INPUT" | jq -r '.cwd // empty')

if echo "$COMMAND" | grep -qE "git (checkout|switch) "; then
  cd "$CWD" && npm ci
fi
