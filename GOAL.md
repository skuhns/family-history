# Campaign goal

**Build the most complete, fully-sourced, locally-archived family history possible for both the
Kuhns (paternal) and Mobley (maternal) lines — and make it all discoverable in the board UI.**

Done = for every reachable ancestor and their siblings/cousins:
1. **Identified & dated** (birth/death/places) with the relationship rated proven/likely/weak.
2. **Enriched** with life facts from records (occupation, military, residences, immigration, cause).
3. **Sourced locally** — every claim backed by a file stored in this repo (gravestone photo,
   census image, obituary, vital record, DOM capture) so the tree is self-contained and anyone
   can verify it even if the original links rot.
4. **Discoverable** — the person's archived photos/records show in the board's detail panel.

Keep going — extend every leaf line back, add every sibling, chase maiden names and parents —
until no new verifiable person or record can be found. Target: more thorough than the Ancestry tree.

## Tooling in use
- Logged-in Chrome on :9222, driven by CDP scripts (scratchpad/cdp*.js). Paid Ancestry + FamilySearch.
- `tools/build-board.py` regenerates the board data from `data/tree.json` (source of truth).
- Archives: `sources/<line>/graves|census|records/`. Each person may carry a `media` list in tree.json.

## Honesty rules still bind
Census/vital/gravestone = proven. Find A Grave contributor links = likely. Tree-only = weak.
Living people added by the user's explicit permission; kept flagged, never published.
