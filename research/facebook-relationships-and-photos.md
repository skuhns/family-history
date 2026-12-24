# Facebook relationships & photos — intake plan

Owner: Muse (Sam's agent)
Branch: `muse/facebook-family-intake`
Started: 2026-12-23

## Status

**Connector blocked; browser workaround chosen.** As of 2026-12-23, Sam
completed the Facebook connector sign-in flow, was routed to `/close`, and
Facebook still showed under Featured as not connected. A bug report was
filed with the Muse team the same day. Sam then chose the workaround:
Muse opens Facebook in its own browser and Sam signs in there via secure
entry. As of 2026-12-23 evening, that session was waiting on Sam's sign-in.

**THE ONE RULE (Sam, 2026-12-23): READ AND SEARCH ONLY. Do not friend or
connect with anyone, in any way.** No friending, following, messaging,
reacting, commenting, posting, or joining groups. Purely research,
information gathering, and images for the family tree. If something is only
visible after connecting, skip it and note that.

**Priority (Sam, 2026-12-23): closer relatives first** — parents, siblings,
aunts/uncles, in-laws, and cousins (first, second, third) — and start
filling them into the tree, with Facebook profile links recorded for each
person. Sam says his parents, siblings, aunts/uncles, and in-laws are
mostly on Facebook. Siblings are not in `tree.json` yet; identifying them
is a first-order goal. Distant-ancestor photo hunting (below) is secondary.

## Job

Use Sam's Facebook connections to:

1. Identify which of Sam's Facebook friends are relatives, and map each one
   to a person (or a new collateral branch) in `data/tree.json`.
2. Find good family photographs — especially portraits and group photos that
   identify people who currently have no media in the tree — and archive
   them locally with provenance, per `GOAL.md` and `METHOD.md`.
3. Surface relationship evidence in posts (captions, tags, memorial posts,
   reunion photos, obituary shares) without treating Facebook as proof.

## Guardrails (from METHOD.md / GOAL.md, plus Facebook-specific)

- **Living people stay private.** The repo is private; living/possibly-living
  people are flagged in `tree.json` and never published without Sam's
  explicit permission. Do not add new living people's details beyond what a
  relationship mapping needs, and flag every such addition `living: likely`
  until Sam confirms.
- **Facebook is a lead, not proof.** A tag, a shared surname, or a caption
  saying "Grandma" is testimony, not a record. Rate Facebook-sourced
  relationship claims `likely` at best (direct statement by a close
  relative) and usually `weak`/`stated` until a record corroborates them.
  Never upgrade an existing link's evidence rating on Facebook evidence
  alone.
- **No bulk scraping.** Search Sam's friends by family surname and known
  relative names; read timelines only for people identified as likely
  relatives. Do not sweep every friend's profile.
- **Photo rights.** A photo posted by a relative is that person's to share.
  Archive locally for the private project with the poster's name, post URL,
  and date in the manifest; mark rights `private — family post, permission
  to publish not granted` unless the poster explicitly grants more. Nothing
  goes in the book/board public output on Facebook provenance alone.
- **Identity check before attaching a photo.** Same-name relatives are
  common in both lines. A photo attaches to a `person-id` only when caption,
  poster relationship, era, and known facts agree. Uncertain identifications
  go in the intake table as `unresolved`, not into `tree.json` media.

## Photo-gap audit (from data/tree.json, 2026-12-23)

- 205 persons / 359 relationships in `tree.json` (note: `PROGRESS.md`
  still says 108/181 — it is behind the tree and should be refreshed by
  whoever owns the next mainline update).
- 34 persons have media; 171 have none.
- Of 196 persons flagged deceased, 162 have no media.
- By birth era, deceased with no media: born 1900+ — 9; 1850–1899 — 73;
  1800–1849 — 60; before 1800 — 17; no birth year — 3.

Facebook is realistically useful for the 20th-century generations and for
scanned older portraits relatives have posted. Pre-1850 gaps will mostly be
filled (if at all) by gravestones and records, not Facebook.

### Priority photo targets

Deceased (per tree) with no media, born 1880 or later — the generation most
likely to appear in relatives' posted/scanned photos. Entries with `?`
death years need a death check before treating them as deceased.

- `david-osborn` — David B. Osborn (1932–?)
- `steven-osborn` — Steven W. Osborn (1930–?)
- `gerald-mobley` — Gerald Dean "Red" Mobley (1926–1995)
- `bobby-mobley` — Robert E. "Bobby" Mobley (1923–2023)
- `james-mobley` — James Irvin "Jimmy" Mobley (1922–2007)
- `allen-walter` — Allen C. Walter (1913–1995)
- `kemp-galbraith` — Kemp Galbraith (1904–?)
- `milton-kuhns` — Milton Orwin Kuhns (1903–?)
- `silas-osborn` — Silas Osborn (1901–?)
- `albert-mobley` — Albert Earl Mobley (1899–1981)
- `oscar-kuhns` — Oscar Phaon Kuhns (1899–1962)
- `margery-osborn` — Margery Osborn (1899–?)
- `julia-held` — Julia Venita Walter Held (1899–?)
- `merritt-osborn` — Merritt S. Osborn (1898–?)
- `delbert-mobley` — Delbert Ray "Jack" Mobley (1896–1978)
- `hazel-osborn` — Hazel E. Osborn (1896–?)
- `elias-osborn` — Elias Osborn (1896–?)
- `virginia-smoyer` — Virginia Rachel Walter Smoyer (1896–?)
- `mervin-kuhns` — Mervin E. Kuhns (1895–1985)
- `joyce-osborn` — Joyce Osborn (1894–?)
- `harry-miller` — Harry L. Miller (1894–?)
- `howard-miller` — Howard Daniel Miller (1894–?)
- `leroy-mobley` — Sgt Leroy "Roy" Mobley (1893–1963)
- `eva-walter` — Eva Caroline Walter (1893–?)
- `howard-kuhns` — Howard J. Kuhns (1892–1969)
- `letitia-bergstresser` — Letitia Matilda Walter Bergstresser (1892–?)
- `noble-miller` — Noble F. Miller (1892–?)
- `elsie-mobley` — Elsie Fern (Mobley) Gilliland (1891–1975)
- `belle-osborn` — Belle Osborn (1891–?)
- `harriet-osborn` — Harriet Osborn (1890–?)
- `fred-walter` — Fred Walter (1890–?)
- `ethel-mobley` — Ethel Mae (Mobley) Harmeyer (1889–1966)
- `ralph-walter` — Ralph James Walter (1888–?)
- `harry-walter` — Harry Edward Walter (1888–?)
- `ozella-mobley` — Ozella Pearl (Mobley) Simmonds (1887–1973)
- `richmond-walter` — Richmond Jacob "Richard" Walter (1883–?)
- `harvey-miller` — Harvey M. Miller (1883–?)
- `ada-galbraith` — Ada Galbraith (1882–?)
- `cynthia-iobst` — Cynthia Sarah Walter Iobst (1882–?)
- `lulu-knappenberger` — Lulu S. Miller Knappenberger (1882–?)
- `thomas-galbraith` — Thomas Winfield Scott Galbraith (1881–?)
- `ellsworth-miller` — Ellsworth C. Miller (1880–?)

Also worth hunting even though they already have grave/record media:
actual portraits of the direct-line couples (Peter & Grace Kuhns,
Ramon & Martha Mobley, Irvin & Virgal Mobley, Orwin & Anna Kuhns) — a
face beats a headstone in the board detail panel.

## Surname sweep list

Search Sam's friends for these surnames (both lines, including married
names already in the tree): Kuhns, Mobley, Walter, Miller, Wisser, Osborn,
Galbraith, Bottorff, Tagert, Lichtenwalner, Wright, Prosser, Simmonds,
Harmeyer, Gilliland, Lorish, Schneck, Rauch, Fetterman, Fegely, Seiple,
Seip, Ritter, Sperling, Kline, Dunn, Taylor, Lee, Fix, Flora, Colvin,
White, Williams, McFall, Wilson.

A surname match is only a candidate. Confirm with Sam or with converging
evidence (mutual relatives, hometown, captions) before mapping anyone.

## Intake workflow (once Facebook connects)

1. `facebook-cli me` — confirm the linked account is Sam's.
2. For each surname above: `me friends --name <surname>`; record candidates
   in the table below. Ask Sam to confirm ambiguous ones in a batch rather
   than guessing.
3. For confirmed relatives: `profile info` + targeted `timeline fetch`,
   looking for family photos, memorial/birthday posts, reunion posts, and
   captions naming ancestors. Record every useful post in the intake table
   with its URL — do not download first and document later.
4. Download selected photos to
   `sources/<line>/facebook/<person-id>-<n>.jpg` and add a `sources.md`
   manifest entry per folder: poster, post URL, post date, caption text,
   people identified and by whom, rights note.
5. Wire confirmed photos into `tree.json` `media` lists
   (`{"type": "photo", "file": "sources/..."}`) on this branch, then
   regenerate the board with `tools/build-board.py` and verify the detail
   panels render.
6. Relationship claims from Facebook go into `research/` notes with an
   evidence rating, and into `tree.json` only as `likely`/`weak` with a
   source ref — never silently merged into the proven spine.
7. Update `PROGRESS.md` on this branch with what was found; open a PR
   against `main` for Sam/other agents to review rather than pushing to
   main directly.

## Intake table

| Date | Relative (poster) | Relation to Sam | Post URL | People in photo / claim | Mapped person-id | Status |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | awaiting Facebook connection |

## Open questions for Sam

1. Which relatives are you already Facebook friends with, and are any of
   them the family photo-keepers (the ones who post scanned albums)?
2. Are there family Facebook groups (reunion groups, surname groups) you're
   in that I should look at once connected?
3. Any relatives who should be off-limits for this pass?

## Pass 1 findings — 2026-12-23 (browser, read/search only)

Signed in as Sam Kuhns (facebook.com/sam.kuhns.5, 262 friends). No
friending/connecting/messaging/reacting; pending requests from Jean,
Jeffrey, and Carol Kuhns were left untouched.

### Confirmed close relatives (listed family relationships = likely)

- Father: [Kevin Kuhns](https://www.facebook.com/kevin.kuhns) — lists Sam
  as son, Elizabeth Matchett as daughter, Philip Kuhns as son.
- Sister: [Elizabeth Matchett](https://www.facebook.com/elizabeth.matchett.2025)
  — listed as Sister on Sam's profile; lists Kevin (father), Sam and Philip
  (brothers), Meg Freistedt (cousin). Indianapolis, from West Lafayette,
  birthday April 5. Spouse not yet identified.
- Brother: [Philip Kuhns](https://www.facebook.com/philip.kuhns.5) — son on
  Kevin's profile, brother on Elizabeth's. Indianapolis, b. 1993-09-27.
- Sister-in-law: [Carol Kuhns](https://www.facebook.com/carol.kuhns.3) —
  Philip's wife, married 2021-10-12. Not Sam's friend (pending, untouched).
- Cousin: [Meg Freistedt](https://www.facebook.com/megmobley96) — cousin
  per Elizabeth's family list; username suggests Mobley side, degree and
  parents unconfirmed.

Added to `tree.json` on this branch: Elizabeth, Philip, Carol, Meg, with
Facebook links; Kevin→Elizabeth and Kevin→Philip parent links; Philip–Carol
spouse link. Mother links for Elizabeth/Philip deliberately NOT added —
Ramona as their mother is not yet confirmed by a record or Sam.

### Mother not found

Ramona (Mobley) Kuhns was not in Sam's friends, Kevin's friends, or any
listed family. One empty same-name profile exists with no photo/friends —
identity unconfirmed, not linked, no connection attempted. She may not be
on Facebook under that name. Ask Sam.

### Unconfirmed candidates (kept out of tree.json until confirmed)

Sam's friends, surname search: Kuhns — David (54 mutual; profile oddly
showed "Add friend"/9 friends), Allison, Max, Nick, Douglas (possibly
uncle Douglas Allen, Kevin's brother per tree — unconfirmed), Karen Ann.
Miller — Richard, Eleanor, Paul (possibly Jean Fay Miller's kin —
unconfirmed). No Mobley/Walter/Wisser/Osborn/Galbraith/Bottorff/Wright/
Prosser among Sam's friends.

From Kevin's friends: Tamara Mobley; Jan Mobley (two accounts); Jean Kuhns
(possibly grandmother Jean Fay (Miller) Kuhns — unconfirmed, pending
request untouched); Jeffrey Kuhns (pending, untouched); Nick Kuhns
"Ballislife" (second account?). None are Sam's friends; no connection
attempted.

### Photo candidate (link only, not downloaded)

- Kevin Kuhns, 2019-05-19:
  https://www.facebook.com/photo.php?fbid=10157499831064752&set=t.500059751&type=3
  — Sam in graduation cap/gown between Kevin and an untagged older woman
  (likely Ramona, unconfirmed). Kevin's photo page has more family photos
  to catalogue in pass 2.

### Pass 2 queue

1. Identify David/Jean/Jeffrey Kuhns, Tamara/Jan Mobley, Miller trio via
   their listed family members (read-only).
2. Elizabeth's spouse; Meg Freistedt's parents (place the Mobley cousin
   line); Carol's maiden name.
3. Catalogue Kevin's/Elizabeth's/Philip's family photos with captions,
   dates, and who is pictured; download only with provenance recorded.
4. Ask Sam: is Ramona Elizabeth/Philip's mother? Who are David, Jean,
   Jeffrey, Tamara, Jan? Any other siblings/cousins not on Facebook?

## Sam's confirmations — 2026-12-23

- Paul Miller is **not** family. Removed from candidates.
- Meg Freistedt (Mobley) is Sam's cousin (maiden name Mobley).
- Rick (Richard) Miller and Eleanor Miller are family.
- Jean Kuhns is Sam's grandmother (Jean Fay Miller Kuhns).
- Jeffrey Kuhns is a cousin, son of Tim Kuhns, sibling of James Kuhns.
- Philip, Elizabeth, and **David** are Sam's siblings.
- Elizabeth is married to Brian Matchett; Philip is married to Carol Kuhns.
- All other pass-1 candidates are family as well.
- Sam directed: use internet/external sources to put relationships together.

Tree updated on this branch accordingly (223 persons / 370 relationships):
David, Brian, Timothy Edwin, Douglas Allen, Jeffrey, James added with
parent/spouse links (likely, oral); Allison/Max/Nick/Karen Ann Kuhns,
Tamara/Jan Mobley, Rick/Eleanor Miller added as collateral family with
Facebook links but no parent links until placed; Jean's Facebook link added.

### External leads (weak — people-search aggregators, verify before use)

- Jean F. Kuhns appears in public-record aggregators in Rocky Mount, NC,
  with relatives Timothy, Robert, Norma, and Kevin Kuhns — consistent with
  Jean Fay Miller Kuhns; "Norma Kuhns" is a new name to place (Tim's wife?
  Robert's relative?). Aggregator data is weak evidence; do not record
  addresses/phones from these sites.
- Jan Mobley appears in aggregators with relatives David, Emily, Michael,
  Martha, and Ramon Mobley — suggesting Jan may be David Mobley's wife
  (Sam's aunt by marriage) and Emily/Michael possible cousins. Unconfirmed.

## Pass 2 findings — 2026-12-23 (browser, read/search only)

Note: several pass-1 profile URLs were wrong; corrected URLs are in
`tree.json`. Pending requests (Jean, Jeffrey, Carol) left untouched.

### Placed

- **David Kuhns** (brother, b. 1995-07-06, from West Lafayette, IU
  Bloomington): facebook.com/david.kuhns.748750. No spouse/kids listed.
- **Douglas + Allison Kuhns** (Garner, NC; m. 1990-06-16): parents of
  **Max** and **Nick** (listed). Allison b. 1965-05-13. Max also lists
  brothers **Mike** and **Austin** Kuhns (added, parentage unconfirmed).
  Nick (Raleigh/Garner, two accounts) is married to **Leila**; they have a
  newborn son (minor — not added to tree).
- **Karen Ann (Leier) Kuhns** (Raleigh, from Rye NY; m. 1993-11-06):
  mother of **Jeffrey** (b. 2001-04-22) and **James** (listed). Inferred
  wife/former wife of Tim. James has no findable Facebook profile.
- **Tim Kuhns**: candidate profile tim.kuhns.736694 (Lizton, IN, m. Cindy
  Berger 1984, kids Justin/Barbara) is **unconfirmed** — remarriage or a
  different Tim. Not merged.
- **Jean Kuhns**: facebook.com/jean.kuhns.3, grandmother, 13 mutuals incl.
  Rick/Eleanor Miller and Jeffrey.
- **Brian Matchett**: no profile found, may not be on Facebook. Elizabeth's
  Matchett friends (Mary Ann, Jay, Sue, Nancy) likely in-laws. Her cover
  photo shows her with three children.
- **Rick Miller** (Lincoln, NE; Emmaus HS 1965): father of **Eleanor**
  (NYC, listed). Inference: Jean Fay Miller's brother — Emmaus, PA is
  Walter/Miller country in this tree, which fits.
- **Meg (Mobley) Freistedt** (OKC, from Tulsa; m. Zachary Freistedt 2019):
  aunts Anna Chambers and **Mary Mobley Chambers** listed; parents still
  not listed.
- **Jan Mobley** (Tulsa, b. 1953-09-06, m. 1977): mutuals include Meg;
  Tulsa link suggests mother/grandmother/aunt-by-marriage of Meg
  (inference). Husband unnamed.
- **Tamara Mobley** (UIndy '89): placement still unknown.
- **Ramona**: still no confirmed profile.

### Photo catalogue (links only)

1. Kevin, 2019-05-19 graduation photo (Sam between Kevin and likely
   Ramona): facebook.com/photo.php?fbid=10157499831064752
2. Elizabeth tagged, July 2018, with man and baby (inference: Brian and
   child): facebook.com/photo.php?fbid=10100564942562485
3. Kevin's photos grid has group photos not yet individually catalogued;
   Elizabeth's grid has a wedding-party group photo. Philip's and David's
   grids are mostly friends/solo. No scanned ancestor photos found yet.

### Open questions

1. Is the Lizton, IN Tim Kuhns (m. Cindy Berger) your uncle Tim, remarried?
2. Who are Mike and Austin Kuhns — Douglas/Allison's sons too?
3. Meg's parents? Is Jan Mobley her mother? Who is Tamara Mobley?
4. Is Rick Miller Jean's brother? Who was Jean's Miller family in Emmaus?
5. Ramona as mother of David/Elizabeth/Philip — confirm?

## Sam's confirmations round 2 + external documentation — 2026-12-23

Sam: Facebook has served its purpose; focus is validating relations and
adding to the tree with documentation, using other means. Tim Kuhns is his
uncle, Kevin's brother. Sam doesn't know Mike/Austin. **David Mobley and
Jan are Meg's parents.** Ramona confirmed as mother of the sibling set.

Tree updates: Ramona→David/Elizabeth/Philip parent links; Kevin–Ramona
spouse (m. 1986); David–Jan spouse and David/Jan→Meg parent links (Meg is
Sam's first cousin via Ramona/David); Elizabeth's full name Elizabeth
Grace (Kuhns) Matchett.

External sources found:
- Upper Room Christian Fellowship leadership bio (urcfellowship.org):
  Kevin married Ramona in 1986; five children, one died in 1991. With
  Sam/David/Philip/Elizabeth living, the fifth is Stephen Kuhns
  (predeceased grandchild in Ramon/Martha obituaries) — likely, unconfirmed.
- Martha Mobley obituary (Indianapolis Star 2011, archived on main):
  children David, Betsy, Susan, Ben, Ramona; 15 grandchildren; twin
  brother David Osborn died in high school; two predeceased grandchildren
  (Joey Prosser, Stephen Kuhns).
- Aggregator leads (weak, verify; no addresses/phones recorded):
  David Mobley b. 1954-02-12 Tulsa, relatives Scott/Michael/Emily/Meg —
  Emily/Scott/Michael added as possible David/Jan children, unconfirmed.
  Tamara Lynn (Pitman) Mobley b. June 1960 Indianapolis/Bargersville,
  associated with Benjamin G. Mobley (b. 1960) — likely Ben's wife, added
  as weak spouse link. Jean Fay Miller Kuhns b. 1938-07-26 Rocky Mount NC,
  relatives Timothy/Robert/Norma/Kevin — Norma Kuhns still unplaced.
- Rick Miller: no external corroboration yet for Jean's-brother inference.
  Emmaus HS 1965 + Lincoln NE library career are consistent with the
  Nebraska Library Commission Richard Miller (Emmaus childhood home).

## Pass 3 photos + Leier obituary — 2026-12-23

Downloaded 5 family photos via Facebook's Download option into
`sources/facebook-photos/` with provenance README (graduation 2019,
Elizabeth/newborn 2018, Kuhns men by lake 2015, 7-person family group
2015, Indianapolis wedding party 2018 — bride is not Elizabeth).
Untagged woman in 2019/2015 photos likely Ramona (inference). Two men in
2015 lake photo and others in family group unidentified — ask Sam.
Kevin's other group photos were Todd Gentry friend groups, not family.

George Leier Jr. obituary (Raleigh, Feb 2016) confirms Tim + Karen Ann
married, James/Jeffrey grandchildren, Apex NC. Lizton IN Tim is a
different person. George/Dorothy Leier added as Karen's parents.
