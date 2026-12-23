# Progress log

Read this first each session. Newest entry on top.

## Current state
- **Phase:** Step 2 (record verification) largely done for the paternal line via a 5-agent
  free-source research campaign. Tree + board reconciled to the evidence.
- **Paternal line — now DOCUMENTED back to Jonathan Kuhns & Judith Lichtenwalner** (Montgomery
  1909 + Jordan Lutheran cemetery). Elias→Orwin→Peter all proven (Find A Grave + Montgomery).
  Corrections applied: Lydia **Tagert** (not Fagert); Jonathan's wife = **Judith Lichtenwalner**;
  dropped unsupported "George".
- **Immigrant bridge DEBUNKED:** the Ancestry tree's chain from Johan Philip Kuntz (1762) up to
  the 1692 immigrant John Jacob Kuntz is unsupported — it grafted the wrong Philip (b.1747, who
  moved to western PA). Philip-1762 is real but only a *possible* father of Jonathan. "Maria
  Steininger" as his wife is unsupported (cemetery says "Eva"). See
  `research/findings-deep-spine-kuntz-bridge.md`.
- **Walter/Grace branch (Robert's mother's side): UNVERIFIED** — open claim pending records.
- **Maternal (Mobley): not-found** — unsearchable without anchors. Still needs state/decade +
  grandfather's name from Sam.
- **Sources archived:** Montgomery Berks Annals bio, Jordan Lutheran cemetery transcription,
  Shaub 1910 Kuhns Genealogy PDF, Roberts 1914 Lehigh County history (citation + full Kuntz text).
- **Next actions (browser pass — Ancestry/FamilySearch login):**
  1. Jordan Lutheran baptism register (FamilySearch cat. 293199) → Jonathan's father (settles Philip-1762 link).
  2. Census: Peter in Orwin's household (1910/1920), Orwin's 1900 birth year, Elias/Jonathan 1850–1870 Upper Macungie.
  3. Walter branch: FindAGrave (follow Peter's memorial→spouse) + census for Grace & Thomas Walter.
  4. 1863 tax image permalink (FamilySearch coll. 2075263, PA Dist. 6, Roll 29).
- **Browser:** setup prepped (`tools/browser-setup.md`); user chose "reuse real Chrome" via a
  dedicated logged-in profile. Wire up after login (Playwright MCP + restart).

## What I still need to start Step 1
- Family name and line (surname; earliest ancestor known → which living-or-recent relative).
- Existing data: GEDCOM export (best), Ancestry/FamilySearch link, or a typed list of
  names/dates/places. Letters, photos, documents can be dropped into `sources/incoming/`.
- Places and rough dates known.
- Stories/legends passed down (true or not).
- Target length and who the readers are.

## Log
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
