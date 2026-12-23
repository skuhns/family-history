# Browser tool setup (Playwright MCP → dedicated logged-in Chrome)

Gives Claude Code navigate/snapshot/click/type/screenshot/download tools, driving a
persistent Chrome profile that stays signed into Ancestry & FamilySearch.

## One-time setup (run when no research agents are mid-flight — the restart kills them)

1. **Launch the debug Chrome profile and sign in:**
   ```sh
   ~/Dev/family-history/tools/launch-chrome-debug.sh
   ```
   In that Chrome window, log into **Ancestry.com** (and FamilySearch.org). Leave it running.
   The login persists in `~/.claude-chrome-profile` for future sessions.

2. **Add the Playwright MCP server (connects to that Chrome over CDP):**
   ```sh
   claude mcp add playwright -- npx -y @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:9222
   ```

3. **Restart Claude Code** so it loads the new MCP server. Tools appear as
   `mcp__playwright__*`.

## Guardrails when using Ancestry
- Ancestry ToS forbids bots/scraping; drive it slowly and human-paced, no bulk crawling.
- Use the browser to open a record, then **save the record image** into the right
  `sources/<branch>/` folder and cite it. Prefer free repositories (FamilySearch, Find A
  Grave, archive.org) for volume; use Ancestry for specific records they uniquely hold.

## Teardown
- Quit the debug Chrome window to end the session; `claude mcp remove playwright` to drop the tool.
