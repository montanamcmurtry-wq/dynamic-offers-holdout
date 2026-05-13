#!/usr/bin/env bash
# SessionEnd hook: clean up sentinel files from environment verification.
set -uo pipefail

# Consume stdin (required by hook protocol)
cat > /dev/null

# Remove all sentinel files for this and any stale sessions
rm -f /tmp/.claude-deps-verified-*

exit 0
