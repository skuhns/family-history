# Source-audit changelog

## 2026-12-23 — Audit kickoff: infrastructure + Rohn/Clark wave 1

### Infrastructure (so every claim can be clicked through)
- **Catalog integrity (tree.json):** cataloged 4 sources that were referenced but undefined — `SRC-facebook-2026-12-23` (37 refs), `SRC-george-leier-obit`, `SRC-urcf-kevin`, `SRC-aggregators-2026-12-23`. tree.json now has **0 dangling sourceRefs / 0 missing files**.
- **Source class added:** every source is now classed `primary` / `published` / `derivative` / `secondary-oral` (your word-of-mouth is explicitly denoted *secondary*, per your instruction).
- **Board now renders clickable links:** `build-board.py` emits a source registry (`SREG`) from both catalogs; each person panel shows every source with a class badge + **view source ↗** (page link, opens in a human browser even where bots are blocked) + **saved copy ↟** (local file).
- **rohn-clark.json got a `sources` catalog** (it had none).

### Rohn/Clark wave 1 (4 research agents, verified public sources only)
- Wired VERIFIED sources to the Rohn/Stanfa/Clark/Derhake spine: the-pagorias.com (Caccamo Pagoria/Bova line), FamilySearch Caccamo civil-registration catalog (primary finding aid, film 481396), Hutchens/legacy obituaries, FindAGrave cemetery pages, MyHeritage, and the **free Missouri death-certificate portal** (primary).
- **New people:** Giovanni Pagoria (b.1824) + Giovanna (Guzzo) Pagoria — Pietro Pagoria's parents (the-pagorias.com). Pietro's dates/marriage (29 Apr 1909 Caccamo) added.
- **Corrections:** John C. Clark burial → Assumption Cemetery, Winfield IL (not Sacred Heart), per his 2015 obituary; Margaret (Bova) Pagoria birth-date conflict noted (1888-08-30 vs 1 Sep 1888); Nick Stanfa endogamy flag.
- **New relationship insight:** Helen "Lena" Korting married twice (Roettger, then Kloppenburg) — Loretta Derhake has a maternal half-sister Christine (Roettger) Knobbe, whose FindAGrave memorial is the hub linking the cluster.

### Coverage after wave 1
- tree.json (Kuhns/Mobley): **233/233 persons** and **353/353 parent-child links** sourced (quality skews derivative — only 2 primaries; verification pending).
- rohn-clark.json: **19/89 persons**, 2/111 links explicitly sourced (spine done; 21 deceased collateral + the links need the browser pass).

### Method note / limitation found
Web-research agents **cannot** open FindAGrave, legacy.com, or paywalled Ancestry (HTTP 403 to bots; not in search index). They succeed on compiled-genealogy sites (the-pagorias.com), archive.org books, FamilySearch catalogs, and free government portals. **Primary-record capture (census images, Missouri/Caccamo civil records, wills, deeds) and FindAGrave verification require the serial logged-in Chrome pass** — queued as Phase 3.
