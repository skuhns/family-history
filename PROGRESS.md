# Progress log

Read this first each session. Newest entry on top.

## Current state
- **Phase:** Collect/enrich/archive campaign (see `GOAL.md`). Both lines built deep; `data/tree.json`
  = **108 persons / 181 relationships** (direct ancestors + siblings at each generation). Published
  **private** at github.com/skuhns/family-history.
- **Board** (`board/index.html`) is generated from tree.json by `tools/build-board.py`: left-to-right
  pedigree, evidence colors, "show relatives" toggle, detail panel with Parents/Spouse/Siblings/
  Children links and a **Photos & records** thumbnail grid.
- **Local source archive** (`sources/<line>/graves|census|records/`, wired into panels by
  `tools/attach-media.py`): 28 Find A Grave headstone/portrait photos for the direct line + 4 census
  record images (Osborn 1940/1910, Galbraith 1910/1880). Earlier: Montgomery Berks Annals bio, Jordan
  Lutheran cemetery transcription, Shaub 1910 PDF, Roberts 1914 Lehigh history, Ramon Mobley obituary.
- **Paternal (Kuhns):** Peter (1908–1997) ← Orwin (1868–1940) & Anna Wisser (1871–1951) ← Elias
  (1829–1912) & Lydia Tagert (1835–1925) ← Jonathan (1795–1881) & Judith Lichtenwalner (1801–1876);
  Jonathan→John Phillip Kuntz (1762–1832) = likely (FG); immigrant chain above Kuntz DEBUNKED. Grace
  Sarah Walter (1915–2004) ← Thomas Shearman Walter & Helen May Miller.
- **Maternal (Mobley):** Ramona ← Ramon (1928–2005) & Martha Osborn (1932–2011) ← Irvin (1898–1976)
  & Virgal Galbraith (1900–1973) ← Jacob (1865–1929) & Jennie Bottorff (1867–1944) ← Jesse Ralph
  Mobley (1818–1895) / Milton Bottorff (1826–1926). Osborn: Martha ← Merritt S. (b.~1898 KS) ←
  **Stephen B. Osborn (b.~1858)**. Galbraith: Virgal ← James T. (b.~1876) & Ada ← Rebecca (b.~1835).
- **Open gaps / next actions:**
  1. Complete sibling lists at every generation (parallel Find A Grave sweep in progress).
  2. Jordan Lutheran baptism register (FamilySearch cat. 293199) → PROVE Jonathan→Kuntz.
  3. Maiden names: Hazel Osborn, Ada Galbraith, Elnora McFall's & Sarah Wilson's parents.
  4. Census corroboration + image capture for the Kuhns spine (Upper Macungie 1850–1920).
  5. Peter↔Grace marriage record (still family-sourced).
- **Browser:** CDP scripts against the logged-in Chrome (:9222) — paid Ancestry + FamilySearch + FG.

## Log
### 2026-12-23 — Browser pass: maternal line unlocked, paternal spine verified
- Wired the logged-in Chrome via CDP scripts (read bot-walled legacy.com + Find A Grave).
- Mobley obituary (Ramon, Indianapolis Star 2005) → built maternal line 6 generations deep.
- Find A Grave pass confirmed the Kuhns spine at Jordan Lutheran; dated Jonathan (1795–1881);
  upgraded Kuntz→Jonathan to likely; added Wisser & Walter branches; verified Grace Walter.
- tree.json 31 persons/40 rels; board + detail sources updated; 2 findings docs added.

### 2026-12-23 — Docs ingested, paternal line built, board v1
- Received the 3 Kuhns docs; archived to `sources/kuhns-paternal/` with `sources.md` manifest.
- Read all three: Ancestry tree screenshot (full paternal spine), 1863 Upper Macungie tax list
  (primary; Kuhns men incl. Jonathan), Lehigh County history (Kuntz immigrant origin, 1692).
- Rewrote `data/tree.json` with the paternal spine + evidence tiers; wrote `research/kuntz-origin.md`.
- Confirmed Ramona = Sam's mother. Built `board/index.html` v1 (pan/zoom explorable tree).

### 2026-12-23 — Step 1 started
- Searched Downloads for the "3 Kuhns documents": not present (filename + Spotlight content
  search + eyeballed cryptic PDFs — all were Sam's own lease/EIN/shipping docs). No "Mobley"
  anywhere on the machine.
- Recorded oral skeleton into `data/tree.json`; wrote `research/step1-evidence-log.md`.
- Public recon (web): no reliable matches on either line with names-only data. Attached none.

### 2026-12-23 — Project set up
- Created project at `~/Dev/family-history` with folder structure, `METHOD.md`
  (Beauchamp 6-step method + honesty rules), `README.md`, this log. Git initialized.
- Blocked: user's family details not yet provided (template placeholders were still blank).
