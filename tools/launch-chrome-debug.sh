#!/usr/bin/env bash
# Launch a dedicated, persistent Chrome profile with remote debugging so the
# Playwright MCP can drive it. Sign into Ancestry (and FamilySearch) in this
# window ONCE; the login persists in the profile dir across sessions.
set -euo pipefail
PROFILE="$HOME/.claude-chrome-profile"
PORT="${1:-9222}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$PROFILE"
exec "$CHROME" \
  --remote-debugging-port="$PORT" \
  --user-data-dir="$PROFILE" \
  --no-first-run --no-default-browser-check \
  --remote-allow-origins=* \
  "https://www.ancestry.com/"
