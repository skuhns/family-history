# Flagged for human review — hard-to-read, blocked, or conflicting

## Needs a logged-in / human browser (bots get HTTP 403, not in search index)
- **All FindAGrave memorial & cemetery pages** — findagrave.com returns 403 to automated fetch and pages don't appear in web search. Every FG memorial number in the data is currently **cited but unverified**; a human (or the CDP browser) must open each to confirm it maps to the right person/dates. This affects most Rohn/Clark/Mobley/Kuhns grave citations.
- **legacy.com obituaries** — also 403 to bots; readable only via search snippets or a human browser.
- **Missouri death-certificate DB & St. Louis vital records** — server-side search forms; can't be queried by fetch, must be run interactively.

## Hard-to-read primary records (flag at capture time)
- **Caccamo stato civile (Antenati / FamilySearch film 481396)** — Italian, handwritten, "microfilm ad alta riduzione (42x)" high-reduction, poor legibility. Reading needed for the Stanfa/Pagoria/Bova births & the endogamy test. Save scans + flag for careful transcription.
- **JS-rendered obituary pages** (e.g. friedrichjones.com) — fetch returns only the title; full text needs a rendered browser.

## Conflicts to resolve with a primary
- ~~**Orwin Elias Kuhns birth year**~~ **RESOLVED** → **28 Nov 1868, Siesholtzville, Berks Co.** (1891 marriage record + 1930 census + FindAGrave/NUMIDENT all agree on 1868; Montgomery 1909's '1865' is the minority/erroneous reading). Married Anna Wisser 5 Dec 1891, Fogelsville.
- ~~**Margaret "Margherita" (Bova) Pagoria birth**: 1888-08-30 vs 1888-09-01~~ **RESOLVED** → 30 Aug 1888 (headstone, FG #263486350).
- **David Adolph Rohn** — two FindAGrave memorials (224674289, 277136664) for the same name; risk of Sr/Jr conflation. Confirm which is which.
- **John C. Clark burial**: data/notes implied Sacred Heart (Florissant); his 2015 Friedrich-Jones obituary says **Assumption Cemetery, Winfield IL**, St. Thomas the Apostle Parish, Naperville. → corrected.
- **Nick Stanfa**: FindAGrave gives 1907 birth; family tree gives 1906-08-19. ID "strong but not certain" (no family links on FG).
- **Johannes Lichtenwalner (immigrant) origin — two conflicting claims**: Hopkin-Thomas project says "Kreuth, Brandenburg" (implausible — likely a mis-transcription); a Forgotten-Books family history says "Kolmberg, Germany, ~1708, settled PA 1733". Neither verified against a register. Fix the real village via Meyers Gazetteer, then Matricula/Archion. Both now cited as leads on judith-lichtenwalner.
- ~~Jesse Ralph Mobley county~~ **RESOLVED** → Bartholomew Co. (Hartsville College Cemetery, FG #49399328 + 1895 obituary); corrected in data (was Whitley). b.18 Mar 1818, d.24 Nov 1895.
- ~~Jacob A. Mobley birth year~~ **RESOLVED** → 1865 (grave FG #8208569).
- **Sgt Milton Smyser Bottorff**: the **"Sgt" / Civil War** attribution is an **unverified assumption**, not sourced. Confirm (NARA pension / SUVCW Indiana / 1926 obituary) or drop the rank.

## ~~Open disambiguation — Oscar Clark~~ PARENTAGE RESOLVED (death cert still open)
**RESOLVED (2026-12-24):** Charles Bennett Clark (b.20 Feb 1917 St. Louis) → father **Oscar Clark** + mother **Ida Bennett**, proven by his own SSA Applications & Claims Index entry ('Bennett' = mother's maiden name). Full sibling **Paul Hall Clark** (b.26 Jul 1919) added. Candidate **#30099 (d.1965) RULED OUT** (that Oscar's wife = Alena, parents William Clark + Fannie Wylie, b.1891 Arkansas). STILL OPEN: the correct Oscar's own death cert (#8176 d.1943 or #37510 d.1935) — retrieve via the live MO death-cert search (Cloudflare/JS-gated; needs the browser), or pull Ida (Bennett) Clark's death cert, to get Oscar's + Ida's own dates.

### (original note) Oscar Clark (Charles B. Clark's father)
MO death-cert portal returns **many** "Oscar Clark" matches. St. Louis-area candidates: d.1943 St. Louis City #8176; d.1935 St. Louis City (Oscar E.) #37510; d.1965 St. Louis #30099 (father William Clark, mother Fannie Wylie, spouse Alena — probably NOT ours). Cannot pick without Charles Bennett Clark's (b.1917 St. Louis) birth or marriage record naming his parents, or confirmation Oscar's wife = Ida (Bennett). **Do not wire until disambiguated.** Ida (Bennett) Clark search needs a rerun (the paired query returned the cached Oscar set).

## Integrity corrections made this audit (Kuhns)
- **Shaub "Kuhns Genealogy" (1910) was a MISATTRIBUTION** — it documents an unrelated family (Bernard Kuntz, Cherryville/Northampton → Black line), no Jonathan/Elias/Upper Macungie. It was cited by no person (so no claim fell), but its catalog entry is now annotated "do not cite for this spine." The PDF stays on disk for reference.
- **John Phillip Kuntz → Jonathan Kuhns link downgraded `likely` → `weak`.** No source documents it; only circumstantial (same Jordan Lutheran cemetery; stones spell KUNTZ vs KUHNS). The claimed immigrant "John Jacob Kuntz (1692)" is unsupported and is not a node in the tree.
- ~~Jonathan Kuhns's 1795–1881 dates unsourced~~ **RESOLVED** — his Jordan Lutheran headstone (Find A Grave #79529399) gives b.1795, d.26 Jun 1881; now cited. (FG also family-links John Philip Kuntz as father, but that's a user assertion, not a sourced record — link stays `weak`.)
- **Duplicate resolved:** two "Milton Orwin Kuhns" nodes (`miltono-kuhns`, `milton-kuhns`, same parents) merged into one.

## Endogamy — open question (flagged aggressively)
- **Stanfa × Stanfa**: Rita's father **Nick Stanfa** (b.1906, parents unknown) and her maternal-line ancestor **Filippa (Stanfa) Bova** (b.~1865, Caccamo) are both Stanfas from the same tiny comune. No source connects or separates them. Only the **Caccamo civil registers (film 481396)** can decide — find Filippa's birth act + parents, and any Stanfa birth matching Nick's father. Until then: possible but unproven cousin marriage; the automated kinship check misses it because Nick Stanfa has no recorded parents. **UPDATE (2026-12-24):** Nick Stanfa's Cook Co. death record now names his parents — **Joseph Stanfa + Gloria Bova** (both Caccamo). So the endogamy is on TWO axes: (1) Nick's father Joseph **Stanfa** vs Jennie's maternal grandmother Filippa (**Stanfa**) Bova; (2) Nick's mother Gloria **Bova** vs Jennie's mother Margaret (**Bova**) Pagoria. Nick and his wife Jennie Pagoria are very likely cousins through the Caccamo Bova and/or Stanfa families. Quantify via the Caccamo civil registers (Joseph Stanfa's & Gloria Bova's parents vs Ignazio Bova/Filippa Stanfa). **NEW LEAD (2026-12-23):** Filippa (Stanfa) Bova's grave (#233474246) names her siblings — including **Nicasio Stanfa (b.1870)**. Test whether Nick Stanfa (b.~1906) descends from this family (e.g. as Nicasio's son/grandson) via the Caccamo registers.
