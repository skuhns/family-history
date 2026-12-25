## 2026-12-25 — Miller/Wagner line: originals pulled, Elvina resolved

Identified the "Elovina" of the 1880 census as Elvina Wagner, the woman recorded as
Ellen from 1900 on: she is "Elvina" in her father Daniel Wagner's household in both
the 1860 and 1870 censuses at Upper Milford, with the mother and brother her 1919
obituary names. No third wife; Charles Miller married twice, Eliza Wieder (Oct 1859,
to her death 3 Oct 1873) and Elvina/Ellen Wagner (about 1873-74).

Archived 14 original scans from FamilySearch at full resolution — the 1860 and 1870
Wagner sheets, the 1870, 1880 and 1900 Miller sheets, the 1950 Kuhns sheet, and seven
marriage registers (1859, 1895, 1898, 1902, 1909, 1914, 1915) — plus 11 gravestone
photographs from Find a Grave. All wired to their sources and shown on their people.

Added seven documented spouses (Wickert, Hunsberger, Snyder, Race, Schneck,
Knappenberger, Lorish), Ellen's brothers William G. and Thomas G. Wagner, and three
children of Eliza from the 1870 household. Charles's death fixed at 25 April 1900.

Tree: 369 people, 614 relationships, 263 sources, 42 with a local file. 33 tests pass.

# Source-audit changelog

## 2026-12-24 (later) — Jean Fay Miller's line, and the Miller loop
- **Sam's paternal grandparents are second cousins.** Robert Frank Kuhns and Jean Fay Miller are both
  great-grandchildren of Charles G. Miller (1832-1900) and Ellen Susanna (Wagner) Miller (1853-1919):
  Robert through their daughter Helen May (Miller) Walter, Jean through their son Elmer J. Miller.
  Proven by the 1909 and 1898 Lehigh Co. marriage records naming the same parents, and by the Fairview
  Cemetery memorials (#150859195, #131891452) listing Helen and Elmer as siblings.
- Jean's parents identified: Russell Charles Miller (b.1901) x Caroline E. (Kiess) Miller (b.5 Sep 1898),
  m. 26 Jun 1920 Lehigh Co.; Jean is the youngest of nine, aged 1 in the 1940 census at Emmaus.
- Added her eight siblings, her Schrader grandmother and the Kiess grandparents with their eight other
  children; dated Elmer and Helen from their stones. tree.json 334 -> 357 persons, 243 sources.
- Name spelled Kiess in every record, not Keiss. Russell's and Caroline's deaths still unfound.

## 2026-12-24 — Jean Fay Miller round (FamilySearch, logged-in browser)
- **Proven:** Robert F. Kuhns is the son of Peter Frank Kuhns and Grace Walter — 1950 census, Milford
  Twp., Lehigh Co., PA (ark 1:1:6X1Q-6QKT). Was likely/oral. Added his siblings Carlton W. (b. abt 1932),
  Thomas (b. abt 1934) and Joan M. (b. abt 1947).
- **Proven:** Robert F. Kuhns + Jean F. Miller as parents of Timothy (N.C. marriage 1993, ark 1:1:QP92-211Z)
  and of Douglas (N.C. marriage 1990, ark 1:1:QP9V-36KK). Both were likely/oral.
- **New in-laws recorded:** Allison's maiden name Yeargan, parents Thomas R. Yeargan and Frances D. Poole;
  Karen Leier's parents named as George Leier and Dorothy Grill in the register.
- **Conflict flagged:** Robert b. 1935 (family) vs age 14 in May 1950; Jean b. 26 vs 27 Jul 1938;
  Douglas's marriage 24 Mar 1990 (register) vs 16 Jun 1990 (Facebook).
- **Not found:** Jean's parents. Full negative log in `research/findings-jean-miller.md`.

## 2026-12-24 — Kuntz line settled
- **Proven:** John Philip Kuntz → Jonathan (1832 estate file); Theobald → John Philip (1766 baptism); Catharina Steininger → her parents George and Anna Barbara (1799 heirs' agreement).
- **New ancestors:** George Steininger, Anna Barbara Stettler, Leonhard Steininger (landed 1731), his wife Anna Barbara. Christopher Stettler is now an ancestor on both the Kuntz and Lichtenwalner sides (likely).
- **Philip's children:** Henry, Elizabeth, Daniel, George and Anna Maria added beside Jonathan and Catharine.
- **Documents:** clicking a saved record in the atlas shows its title and a link to the original; five Caccamo records now appear on their people.
- **Corrected:** Theobald's 1749 landing was stated as fact; three men of the name landed in 1749-1750.

## 2026-12-24 — Caccamo acts read; claims corrected; atlas
- **Two birth acts read from the scans:** Pietro Pagoria (act 175, 1873; born 1 July) and Margherita Bova (act 215, 1888). New ancestors: Domenico Guzzo, Santa Prinzi, Salvatore Bova, Giuseppe Stanfa.
- **Corrected:** removed an unsupported Caccamo birthplace from Joseph Stanfa and Gloria Bova; moved the 1902 obituary from John Lewis Mobley to his son Lewis; restored Milton Bottorff's headstone evidence; downgraded the Derhake naturalizations to same-name leads.
- **Leads separated from evidence:** ship lists, militia, tax and parish-collection pages that name no one in the tree now sit in a `leads` list, not on people.
- **Tests** (`tests/test_atlas.py`) guard these and basic plausibility.

## 2026-12-24 — FamilySearch census/records round (parallel lines)
- **Rohn immigrant generation (primary):** 1860 Cook Co. census gives Gustav Rohn's parents Ferdinand + Theresa (Ressel) Rohn, both b. Bohemia; children's birthplaces date the emigration to ~1854. Gustav Adolph Rohn pinned (b.27 Mar 1853, d.2 Jan 1937, Oak Woods; m. Mary Susan Zell). Parentage upgraded likely→proven; merged two duplicate nodes I'd briefly created.
- **Nick Stanfa's parents:** Cook Co. death index names Joseph Stanfa + Gloria Bova, b.19 Aug 1906 PA. Surnames match his wife's maternal line; kinship unproven.
- **Clark parentage resolved:** Charles Bennett Clark's SSA application → father Oscar Clark + mother Ida Bennett (b.20 Feb 1917 St. Louis); sibling Paul Hall Clark added; wrong Oscar (#30099) ruled out by his death cert.
- **Orwin Kuhns birth resolved:** 1891 marriage record + 1930 census → 28 Nov 1868, Siesholtzville, Berks Co. (not Montgomery's 1865).
- **Derhake:** a Hermann Derhake's 1871 St. Louis naturalization (same name, identity not established); John Derhake 1930 census household (St. Ferdinand).
- **Guinnane:** surname present in Rahona East, Carrigaholt parish (Clare Library); not tied to our family.
- Newspaper obituaries (Rohn 1937, Stanfa 1969, Pagoria 1953, the Kuhnses): all paywalled/blocked in free archives — logged as leads, nothing fabricated.

## 2026-12-23 — Deep-documents round: ships, militia, tax, German parishes, dad's Ancestry tree
- **Immigration ships (Strassburger-Hinke via OliveTree):** Charming Nancy 1738 (Hans Jacob Kuntz 42 & 21 — Berks/Bernhard line, disambiguation only), Samuel 1737 (Jacob Kuntz), Samuel 1733 (Jacob Fegely + family). Cited on john-phillip-kuntz; no false links made.
- **Revolutionary War + tax:** SAR patriot records Jacob Kuntz (Pvt) & George Kuntz (1st Lt), 4th Bn Northampton Co. militia, Lehigh Twp (cite PA Archives 5th Ser. Vol.8); Capt. Frederick Kuntz, 8th Co, 1783. Confirmed the 1782 & 1783 Lehigh Township supply-tax lists survive (Northampton Co. Archives). Elijah Mobley, Co. I, 84th Indiana Inf.
- **German church records (the Bavaria ask — honestly NW Germany):** the Kloppenburg/Derhake surnames suggest Oldenburg-Münsterland (not proven); that region's Catholic registers are FREE on Matricula (region `vechta`). Wired Cloppenburg St. Andreas + Essen(Oldb) St. Bartholomäus as candidate origin parishes. Added Henry Kloppenburg's German-born parents (Henry Sr + Catherine Timme, grave #47786074). Birth village still needed (via US naturalization papers).
- **Ancestry tree now a cited source:** reclassified SRC to the family-maintained "Kuhns Family Tree" (live URL, tree 214054659, read via the logged-in browser — login-walled to web agents) as a user tree; added the Wisser/Muthart ancestors it shows (Jacob Wisser, Anna Debertheiser, Abraham Muthart, Leah Long) as tree-claims. Next: harvest the record images attached to its nodes.
- **Lichtenwalner** immigrant origin: two conflicting unverified claims (Kolmberg vs Kreuth) recorded as leads; **Bottorff** "Sgt" Civil-War claim rank unverified (his headstone does carry Co. F, 38th Reg.).
- Totals: tree.json 237 persons / 55 sources; rohn-clark.json 104 / 48; board 341 persons, 488 parent-child links.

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

### Wave 2 — Sam's side (Kuhns + Mobley, 2 agents)
**Mobley (maternal):** wired the Fairfield OGS "Mobley Family Line" (published; Frederick Co. MD wills, Mordecai & Lewis, MD→IN migration), Prof. Lewis Mobley & Jesse Ralph Mobley FindAGrave obituary memorials, and Martha Mobley's 2011 obituary. Flagged: Jesse Mobley county (Whitley→Bartholomew likely), Jacob Mobley birth-year conflict, and that **Milton Bottorff's "Sgt"/Civil War rank is unsourced**.

**Kuhns (paternal) — the audit's most important findings:**
- The spine **Jonathan → Elias (b.1829) → Orwin (b.1865) → Peter F. (d.1997)** is solidly published (Montgomery 1909 Berks Annals p.1183 + Jordan Lutheran cemetery index, same family plot Lot 44). Attached both to the spine.
- **Shaub's "Kuhns Genealogy" (1910) is a DIFFERENT family** (Bernard Kuntz → Black). Annotated "do not cite"; it backed no claim.
- **Downgraded John Phillip Kuntz → Jonathan Kuhns to `weak`** — undocumented; the immigrant "John Jacob Kuntz (1692)" is unsupported. The two records that would settle it (Jordan Lutheran baptism register ~1795; Kuntz's 1832 estate file) are now P1 in the backlog.
- Flagged Jonathan's 1795–1881 dates as unsourced; Orwin's birth preferred to 1865.
- **Merged a duplicate** ("Milton Orwin Kuhns" ×2) → tree.json now 232 persons.

### Phase 3 begun — primary records captured via the logged-in browser
Drove the Missouri State Archives death-certificate portal (free government images) and recovered **three actual primary death certificates**, each linked on its person node:
- **Henry Kloppenburg** — cert. #37154, d. Oct 1934, St. Francois Co.
- **Helen Mary (Korting) Kloppenburg** — cert. #18688, d. 28 May 1961, St. Charles Co.; **names her father, William Korting**.
- **John Henry Derhake (Sr.)** — cert. #29309, d. 15 Jul 1965, St. Louis City; **names his parents, Herman Derhake & Elizabeth Hollander**.

**New ancestors added from these primaries** (evidence: likely): William Korting; Herman Derhake; Elizabeth (Hollander) Derhake. Death dates for Henry, Helen & John Sr. set from the certificates. (Direct PDF download is bot-blocked, so the citation is the stable image URL — clickable in a human browser.)

## 2026-12-23 — Deep discovery round (5 agents + browser harvest)

### Church & published records (Kuhns/Kuntz) — read in full
- **John T. Humphrey, *PA Births, Lehigh County 1734–1800*** (transcribed baptisms, Jordan Lutheran incl.): records **NO Jonathan Kuhns** — documentary evidence *against* the Kuntz parentage. Shows a Philip Kuhns m. Cath. (Steininger) with son Daniel 1791, and a Johann Philip Kunz & Catharina (children 1789, 1800).
- **Roberts, *History of Lehigh County* (1914) vol II "Kuntz Family" pp.759–761**: the immigrant "John Jacob Kuntz b.1692 Niederbronn, *Charming Nancy* 1738" is the **Bernhard/Cherryville line — a different family** (the source of the old misattributed claim). "Fetterman Family" sketch independently confirms Jonathan + Judith Kuhns & daughter Julia Ann (1823). Shaull genealogy = same Cherryville line, ruled out.
- Next primary: original Jordan Lutheran register 1776–1814 (FS cat. 293199) / Jordan Reformed baptisms (GenPA item 8308).

### Census (free USGenWeb transcriptions)
John Lewis Mobley, 1840 Clifty Twp, Bartholomew Co.; Milton Bottorff household, 1850 Charlestown Twp, Clark Co. (age 23, cooper); Kuntz households 1820 Macungie + 1810 Lehigh Twp, Northampton (→ township correction).

### Graves harvested via logged-in browser (Find A Grave)
- **Roettger/Kloppenburg cluster**: Helen Korting married twice (Gerhard Roettger d.1911, then Henry Kloppenburg) — added Loretta's 3 Roettger half-siblings + 4 Kloppenburg full siblings (+8 people).
- **Kuhns**: Jonathan's grave (dates sourced) + all 10 children + Kuntz + Judith, each with memorial + dates.
- **Mobley**: Jesse Ralph Mobley cluster → resolved county (Bartholomew) & Jacob's year (1865); added graves for John Lewis, Ruth, Elnora, Jacob; Jesse×Elnora marriage.
- **Sicilian**: Pagoria/Bova/Stanfa graves (Assumption Cem.) — Margaret's birth date resolved (30 Aug 1888); Filippa Stanfa Bova's stone names 8 siblings incl. **Nicasio Stanfa (b.1870)** — endogamy lead. Nick Stanfa #199207704 (1907–1969).
- **Clark**: Charles (#35632169) & Lillian Guinnane (#35632124) graves confirmed.

### Original-country archives (free scans/registers, cited for a human to read)
- **Antenati (Portale Antenati, free)**: exact Caccamo civil-register galleries — Nati 1873 Reg 55 (Pietro Pagoria), Nati 1888 Reg 70 (Margherita Bova), Matrimoni 1909 Reg 91 (Pagoria–Bova) + decennial indexes. New ancestors Filippo Pagoria + Giuseppa Sireci (Giovanni's parents). A candidate Caccamo Stanfa line (Giuseppe→Ciro→Maria Teresa) recorded as an unverified endogamy lead.
- **Ireland**: Guinnane surname → Rahona East, Carrigaholt parish, Co. Clare; free NLI Catholic parish registers (microfilm 02485).
- **Bohemia**: Gustav Rohn's Reichenberg registers at SOA Litoměřice (FS Liberec-Ruprechtice cat. 1989014).
- **Maryland**: John Mobley will (d.1795, Frederick Co. Will Book GM-3, m. Chloe Crouch, son of Thomas Mobberley Sr.) — added above Mordecai.

Tree now **336 people**. Resolved flags: Jonathan dates, Jesse county, Jacob year, Margaret birth date. Bottorff "Sgt" stays unverified (no service record found anywhere reachable).

### Method note / limitation found
Web-research agents **cannot** open FindAGrave, legacy.com, or paywalled Ancestry (HTTP 403 to bots; not in search index). They succeed on compiled-genealogy sites (the-pagorias.com), archive.org books, FamilySearch catalogs, and free government portals. **Primary-record capture (census images, Missouri/Caccamo civil records, wills, deeds) and FindAGrave verification require the serial logged-in Chrome pass** — queued as Phase 3.

## 2026-12-24 — Older generations, graves, atlas
- Added 85 older-generation people and 2 Kuntz immigrants (`tree.json`) from Roberts 1914, the 1900 Lichtenwalner history, Pennsylvania German Pioneers, the Kutztown history, the Dorsey genealogy, Maryland will abstracts and county histories. Each link has its own evidence tier.
- Removed Johannes George Wieser and Elizabeth Kohler as Jacob Wisser’s parents; Daniel Wisser added.
- Corrected dates: Jonathan Kuhns, Johannes and Catharina Lichtenwalner, Thomas and Matilda Walter, Aeneas Galbraith Sr.
- Kloppenburg/Timme grandparents and the 1877 *Neckar* landing added (`rohn-clark.json`).
- `data/findagrave.json`: 208 memorials in 70 cemeteries, one memorial per person.
- Atlas warns on any ancestor reached only through a tree claim or weak link.
- Caccamo civil acts of 1865, 1887 and 1897 merged; Joseph Stanfa and Gloria Bova linked to their parents (likely).
- Maryland and Indiana links tested: Aeneas Galbraith’s father Arthur is proven by his 1818 will; Pumphrey and Alley are likely; John Henry Bottorff is now weak.
- 24 older people added on Madeline’s lines: Derhake, Hollander, Kruessel, Zell, Apgar (likely); Buck, Schock, Chamberlain (reached through a tree claim).
- 18 photos that are not gravestones relabelled.
- `research/older-name-clues.md`: unproven parents claimed on Find a Grave.
- Lehigh County links tested: Anna Davidheiser’s parents now likely (pension file W.3391). Henry Davidheiser died in 1838, his widow by spring 1851. No other rating changed.
