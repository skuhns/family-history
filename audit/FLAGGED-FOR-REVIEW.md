# Flagged for human review — hard-to-read, blocked, or conflicting

## Needs a logged-in / human browser (bots get HTTP 403, not in search index)
- **All FindAGrave memorial & cemetery pages** — findagrave.com returns 403 to automated fetch and pages don't appear in web search. Every FG memorial number in the data is currently **cited but unverified**; a human (or the CDP browser) must open each to confirm it maps to the right person/dates. This affects most Rohn/Clark/Mobley/Kuhns grave citations.
- **legacy.com obituaries** — also 403 to bots; readable only via search snippets or a human browser.
- **Missouri death-certificate DB & St. Louis vital records** — server-side search forms; can't be queried by fetch, must be run interactively.

## Hard-to-read primary records (flag at capture time)
- **Caccamo stato civile (Antenati)**: Italian, handwritten, but legible at full resolution. Method and results: `research/scan-reading-method.md`.
- **JS-rendered obituary pages** (e.g. friedrichjones.com) — fetch returns only the title; full text needs a rendered browser.

## Conflicts to resolve with a primary
- **Ruth (Elder) Mobley’s parents**: only a Find a Grave link names Elijah Elder and Mary Davidge. The whole Elder and Dorsey line hangs on it. Searched without result: Anne Arundel wills index, marriages, 1790 census.
- **John Mobley (d. 1795) as son of Thomas Mobberley**: the compiler only “thinks” so. The 1769 will (Maryland State Archives, Prerogative Wills Liber 37, folio 332) has to be ordered; it leaves John land that a later deed could trace.
- **Catharina Stettler’s father**: Christopher (Stettler sketch, matching dates) or Daniel (two Lichtenwalner sketches). Christopher is used.
- **Jacob Wisser’s father**: Daniel (1914 county history) is used; Find a Grave says Johannes George Wieser. No Daniel headed a Greenwich household in 1800 or 1810; John Wisser’s household there had boys of the right age. John’s 1810 estate could settle it.
- **Theobald Kuntz’s ship**: three men of this name landed in 1749 and 1750. No record says which is ours.
- **Aeneas Galbraith Sr.**: b. 1793 (child lists) is used; Find a Grave heading says 1791.
- **Bottorff minister who died in Kentucky**: Simon (1886 local history) or John Henry (lineage-society page). Clark Co. also had at least two Jacob Bottorffs of similar age.
- **Catharine Pumphrey and Elnora McFall**: listed birth years make each 14 at her first child.
- **maryalmedia-mobley and alameda-taylor**: possibly one person entered twice.
- **Slaveholding**: records name several of the Maryland, Virginia and Tennessee men as enslavers, and name some of the people they held. Kept in each person’s notes.
- **Orwin Elias Kuhns birth year**: Montgomery (1909) prints 28 Nov 1865; the 1891 marriage index, 1930 census index and Find a Grave (28 Nov 1868, aged 72 in 1940) say 1868. 1868 is used; a baptism would settle it.
- ~~**Margaret "Margherita" (Bova) Pagoria birth**: 1888-08-30 vs 1888-09-01~~ **RESOLVED** → 30 Aug 1888 (headstone, FG #263486350).
- **David Adolph Rohn** — two FindAGrave memorials (224674289, 277136664) for the same name; risk of Sr/Jr conflation. Confirm which is which.
- **John C. Clark burial**: data/notes implied Sacred Heart (Florissant); his 2015 Friedrich-Jones obituary says **Assumption Cemetery, Winfield IL**, St. Thomas the Apostle Parish, Naperville. → corrected.
- **Nick Stanfa**: Find a Grave gives 1907; the family tree gives 19 Aug 1906. **Joseph M. Stanfa**: 1932 or 1933.
- **Johannes Lichtenwalner (immigrant)**: his 1733 passport places him at Kreuth in the Colmberg district. No church register seen yet for his baptism.
- ~~Jesse Ralph Mobley county~~ **RESOLVED** → Bartholomew Co. (Hartsville College Cemetery, FG #49399328 + 1895 obituary); corrected in data (was Whitley). b.18 Mar 1818, d.24 Nov 1895.
- ~~Jacob A. Mobley birth year~~ **RESOLVED** → 1865 (grave FG #8208569).
- **Milton Smyser Bottorff**: the Indiana Adjutant General’s report lists him in Co. F, 38th Indiana, 1861–64, corporal then sergeant. The stone’s 1826–1926 dates still need a birth record.

## ~~Open disambiguation — Oscar Clark~~ PARENTAGE RESOLVED (death cert still open)
**RESOLVED (2026-12-24):** Charles Bennett Clark (b.20 Feb 1917 St. Louis) → father **Oscar Clark** + mother **Ida Bennett**, proven by his own SSA Applications & Claims Index entry ('Bennett' = mother's maiden name). Full sibling **Paul Hall Clark** (b.26 Jul 1919) added. Candidate **#30099 (d.1965) RULED OUT** (that Oscar's wife = Alena, parents William Clark + Fannie Wylie, b.1891 Arkansas). STILL OPEN: the correct Oscar's own death cert (#8176 d.1943 or #37510 d.1935) — retrieve via the live MO death-cert search (Cloudflare/JS-gated; needs the browser), or pull Ida (Bennett) Clark's death cert, to get Oscar's + Ida's own dates.

### (original note) Oscar Clark (Charles B. Clark's father)
MO death-cert portal returns **many** "Oscar Clark" matches. St. Louis-area candidates: d.1943 St. Louis City #8176; d.1935 St. Louis City (Oscar E.) #37510; d.1965 St. Louis #30099 (father William Clark, mother Fannie Wylie, spouse Alena — probably NOT ours). Cannot pick without Charles Bennett Clark's (b.1917 St. Louis) birth or marriage record naming his parents, or confirmation Oscar's wife = Ida (Bennett). **Do not wire until disambiguated.** Ida (Bennett) Clark search needs a rerun (the paired query returned the cached Oscar set).

## Integrity corrections made this audit (Kuhns)
- **Shaub "Kuhns Genealogy" (1910) was a MISATTRIBUTION** — it documents an unrelated family (Bernard Kuntz, Cherryville/Northampton → Black line), no Jonathan/Elias/Upper Macungie. It was cited by no person (so no claim fell), but its catalog entry is now annotated "do not cite for this spine." The PDF stays on disk for reference.
- **Jonathan Kuhns**: his stone reads b. 15 March 1797, d. 26 Sept 1881, aged 84 years 6 months 11 days, which agrees with itself. Find a Grave gives 1795.
- **Duplicate resolved:** two "Milton Orwin Kuhns" nodes (`miltono-kuhns`, `milton-kuhns`, same parents) merged into one.

## Endogamy — open question (flagged aggressively)
- **Nick Stanfa and Jennie Pagoria**: probably related. Caccamo acts show Giuseppe Stanfa m. Calogera Bova (1897) and Ignazio Bova m. Filippa Stanfa (1887), with the same two sets of parents: a brother and sister married a sister and brother. If Giuseppe and Calogera are Nick’s parents Joseph and “Gloria”, Nick and Jennie’s mother were double first cousins. Needed: Nick’s 1906 Pennsylvania birth or baptism, or the parents’ passenger list.
- **Giovanni Pagoria**: aged 35 in 1873 per his son's birth act (b. ~1838); the-pagorias.com says 1824.
- **Jesse Mobley's last home**: two 1895 notices disagree (son John, or son Jacob).
- **Hermann Derhake naturalizations** (1871 and earlier): same name only; identity not established. The Oldenburg origin of the Derhake and Kloppenburg families is a surname inference, not a record.
- **Ancestry tree 214054659**: who built it is not established.

## Charles G. Miller of Upper Milford (the Robert–Jean connection)
- **Middle initial: C, probably, not G.** Find a Grave gives Charles **G.** Miller 1832–1900, but his son Ellsworth's 1902 marriage register names the father **Chas. C. Miller**, and the FamilySearch tree attaches the 1880 Upper Milford household to Charles **C.** Miller 1832–1900. The tree still carries G, from Find a Grave; a stone photo or an estate paper would settle it.
- **First-wife children disagree.** Find a Grave lists six children by Eliza (Wieder): Augustus 1860, Mantana 1861, Victor 1864, Laura 1867, Hannah 1870, George 1872. The 1880 census household holds Mary 17, Victor 16, Frank 14, Laura 12, Annie 10, Hannah 8, George 7 — Mary, Frank and Annie are not on the Find a Grave list, and Augustus and Mantana are absent from the census. The "about 18 children" total is therefore roughly right but the first-marriage set is not settled. **This does not bear on the Robert–Jean link**, which runs through the second wife, Ellen.
- **Still wanted:** Lehigh Co. estate papers for Charles (d. 1900) and Ellen (d. 1919), which would list the heirs by name, and the Pennsylvania death certificates of Elmer (1925) and Helen (1918), which name parents. Death certificates are an Ancestry collection; not reachable on the free account.

- **No 1890 census exists for this family, or any Pennsylvania family.** The 1890 population schedules burned after the January 1921 Commerce Department fire; the surviving fragments cover only scattered places in about a dozen states, and Pennsylvania is not one. The gap between 1880 and 1900 is covered here by five children's marriage registers, which name Charles and Ellen as parents.
- **"Elovina Miller" (1880) = Ellen, resolved.** The 1880 indexer read Charles's wife as *Elovina*, aged 27. She is Ellen Susanna (Wagner) Miller, b. Nov 1853, not a third wife: Agnes (b. 1876) and Meda (b. 1879), both in that household, each name their mother as **Ellen** on their marriage registers. Charles had two wives, Eliza and Ellen. The original 1880 page has not been read; the handwriting is still worth checking.
- **First-wife children, more of them.** The 1870 census adds Margaretta (b. 1862), Franklin (b. 1865) and Anna (b. 1869) to Eliza's children, none of them on Find a Grave. Margaretta may be the "Mary" aged 17 in 1880. Augustus and Mantana are in 1870 but gone by 1880.
- **No marriage record for Charles and Ellen (about 1873-74).** Pennsylvania counties only began issuing marriage licences under the Act of 1885, so the second marriage will not be in the county series. It would be in a church register: Old Zionsville UCC (where Eliza is buried), Zions Lutheran, or a Macungie congregation. Not yet searched; needs film browsing.
- **"Elovina" is not from Find a Grave.** The name appears only as the FamilySearch indexer's reading of the wife in the 1880 census. No Elovina Miller appears anywhere in Pennsylvania records, and Find a Grave has no exact match for the name. If a memorial for an Elovina Miller married to another Charles Miller does exist, the link to it should be recorded here.
- **The 1880 name as written.** The original page (image 124 of film 005162266) was read on 2026-12-25. The enumerator wrote something close to "Elvina", not "Ellen"; the index is not at fault. Ellen Susanna Wagner may have been recorded under a German form of her name, or the enumerator took it down by ear. The identification is an inference from the 1900 child count and two daughters' marriage registers, not from the 1880 page. A church baptismal register for the 1874-79 children, naming the mother, would settle it outright.
- **"Elovina" resolved for good (2026-12-25).** Her birth name was Elvina. She is "Elvina Wagner" in her father Daniel Wagner's household in the 1860 census (aged 6) and the 1870 census (aged 16), both at Upper Milford, with her mother Judith and brother William; "Elovina" as Charles Miller's wife in 1880; "Ellen" from 1900 on. Elvina and Ellen are one woman, so there was no third wife and no second mother for the children born 1874-79. The earlier entries above speculating about a separate Elovina are superseded.
- **Still missing: the Charles-Elvina marriage, about 1873-74.** The last real gap in this line. Church register only; Pennsylvania county licences begin in 1885.
