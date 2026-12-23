# Browser access

## WORKING NOW: direct Chrome DevTools Protocol (no MCP, no restart)
The debug Chrome (launched via `launch-chrome-debug.sh`, remote-debugging :9222, logged into
Ancestry/FamilySearch) can be driven with tiny Node scripts over CDP — this already read a
bot-walled legacy.com obituary successfully. Pattern:
- `curl -s http://127.0.0.1:9222/json/list` → find/inspect open page targets.
- Open a URL: `PUT http://127.0.0.1:9222/json/new?<encoded-url>`.
- Read text: connect to the target's `webSocketDebuggerUrl`, `Runtime.enable`, then
  `Runtime.evaluate {expression:"document.body.innerText", returnByValue:true}`.
- Save a record image: `Page.captureScreenshot` (or screenshot a selector) → write the base64 to
  `sources/<branch>/`.
Helper scripts live in the scratchpad (`cdp-grab.js`). Go human-paced on Ancestry (ToS/anti-bot).
This means the Playwright MCP below is OPTIONAL — only worth it if we want richer automation.

---

# Browser tool setup (Playwright MCP → dedicated logged-in Chrome)  [optional]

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
