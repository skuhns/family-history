# Progress log

Read this first each session. Newest entry on top.

## Current state
- **Phase:** Step 2 (record verification). Both lines now built out via a browser pass driving the
  user's logged-in Chrome over CDP (see `tools/browser-setup.md`). tree.json = 31 persons / 40 rels.
- **Paternal (Kuhns) — spine Find A Grave–confirmed at Jordan Lutheran:** Peter (1908 Chapman →
  1997 Coudersport) ← Orwin (1868–1940) & Anna Wisser (1871–1951) ← Elias (1829–1912) & Lydia
  Tagert (1835–1925) ← Jonathan (1795 Fogelsville – 1881 Upper Macungie) & Judith Lichtenwalner
  (1801–1876). **Jonathan→John Phillip Kuntz (1762–1832) upgraded weak→likely** (FG lists Kuntz as
  his father); primary baptism register still needed. Immigrant-chain above Kuntz stays DEBUNKED.
  New branches: **Wisser** (Jesse 1829–1911 & Malinda Muthhard 1833–1904) and **Walter** (Thomas
  Shearman 1880–1937 & Helen May Miller 1888–1918). Grace Sarah Walter (1915–2004) VERIFIED.
- **Maternal (Mobley) — UNLOCKED and built 6 generations deep** from Ramon Mobley's 2005 obituary
  (Indianapolis) + Find A Grave: Ramona ← Ramon (1928–2005) & Martha Osborn (1932–2011) ← Irvin
  Eugene (1898–1976) & Virgal Galbraith (1900–1973) ← Jacob (1865–1929) & Jennie Bottorff
  (1867–1944) ← Jesse Ralph Mobley (1818–1895) & Elnora McFall / Milton Bottorff (1826–1926) &
  Sarah Wilson ← John Lewis Mobley (1790–1842). See `research/findings-mobley-maternal.md`.
- **Sources archived:** Montgomery Berks Annals bio, Jordan Lutheran cemetery transcription, Shaub
  1910 PDF, Roberts 1914 Lehigh history; Ramon Mobley obituary; FG captures (ramon, jacob).
- **Open gaps / next actions:**
  1. Jordan Lutheran baptism register (FamilySearch cat. 293199) → PROVE Jonathan's father (Kuntz).
  2. Martha Osborn's parents; Virgal Galbraith's parents (census, Indianapolis ~1900–1940).
  3. Census corroboration of the FG-linked generations (Mobley IN 1850–1880; Kuhns Upper Macungie).
  4. Peter↔Grace marriage is still family-sourced (FG links no spouse) — find a marriage/census record.
- **Browser:** WORKING via CDP scripts against the logged-in Chrome (:9222) — no MCP/restart needed.

## What I still need to start Step 1
- Family name and line (surname; earliest ancestor known → which living-or-recent relative).
- Existing data: GEDCOM export (best), Ancestry/FamilySearch link, or a typed list of
  names/dates/places. Letters, photos, documents can be dropped into `sources/incoming/`.
- Places and rough dates known.
- Stories/legends passed down (true or not).
- Target length and who the readers are.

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
