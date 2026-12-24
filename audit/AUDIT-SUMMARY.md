# Source audit — summary

Full-tree audit (started 2026-12-23) to put a **clickable source link on every claim**, prioritize **primary** records over notes, denote word-of-mouth as secondary, correct errors, and list what to discover next. 324 people across two families (Kuhns/Mobley + Rohn/Clark).

Read alongside: **[CHANGELOG.md](CHANGELOG.md)** (every change), **[DISCOVERY-BACKLOG.md](DISCOVERY-BACKLOG.md)** (prioritized leads), **[FLAGGED-FOR-REVIEW.md](FLAGGED-FOR-REVIEW.md)** (conflicts, blocked & hard-to-read sources).

## What a human can now do
Open the board, click any person → the panel lists each source with a **class badge** (PRIMARY / published / derivative / oral·secondary) and a **view source ↗** link (the actual page, opens even where bots are blocked) plus a **saved copy ↟** when a local file exists. Word-of-mouth is labelled *secondary*.

## Coverage (after the deep discovery round)
| | persons | persons sourced | catalog sources (primary) |
|---|---|---|---|
| Kuhns/Mobley (`tree.json`) | 234 | 234/234 | 45 (incl. census + church-record primaries) |
| Rohn/Clark (`rohn-clark.json`) | 102 | 35/102 | 43 (11 primary: MO death certs + Antenati Caccamo scans) |

**336 people total.** Kuhns/Mobley fully referenced and now carrying real primaries (census, death certs); Rohn-side spine + the Kloppenburg/Roettger/Pagoria generations grave-sourced, the rest living (privacy) or collateral.

## Headline findings
- **Integrity fix (Kuhns):** Shaub's *Kuhns Genealogy* (1910), on disk, documents a **different family** (Bernard Kuntz → Black) — annotated do-not-cite. The **John Phillip Kuntz → Jonathan Kuhns** parentage is **undocumented** (downgraded to `weak`); the "immigrant John Jacob Kuntz 1692" is unsupported. The spine **Jonathan → Elias → Orwin → Peter F.** is solidly published and now cited to Montgomery (1909) + Jordan Lutheran cemetery index. A duplicate "Milton Orwin Kuhns" node was merged.
- **Primary records recovered (Rohn/Clark):** three Missouri death certificates pulled from the free state portal — Henry Kloppenburg (#37154, 1934), Helen Korting Kloppenburg (#18688, 1961), John Henry Derhake Sr (#29309, 1965) — each linked on its node.
- **New ancestors added:** Giovanni Pagoria & Giovanna Guzzo (the-pagorias.com); William Korting, Herman Derhake, Elizabeth Hollander (from the death certs).
- **Corrections:** John Clark burial (Assumption, Winfield IL); Jesse Mobley county (likely Bartholomew, not Whitley); several dates flagged; "Sgt" rank on Milton Bottorff flagged as unsourced; Stanfa endogamy flagged as unresolved.

## What "fully done" still needs (the browser-dependent Phase 3)
Research agents can't open FindAGrave / legacy.com / paywalled Ancestry (they 403 bots), so these go through the logged-in browser, serially:
1. **The Kuntz bridge** — Jordan Lutheran baptismal register (~1795) or Kuntz's 1832 Lehigh Co. estate file. The one question worth most.
2. **Census images** for both spines (none saved yet) — FamilySearch is free.
3. **More MO death certs** (free): resolve Oscar/Ida Clark (ambiguous — see FLAGGED).
4. **Caccamo civil registers** (Antenati/FamilySearch) — the Stanfa endogamy test; Italian, hard to read.
5. **FindAGrave verification & harvest** — confirm memorials, harvest linked relatives (e.g. the Knobbe hub → Kloppenburg IDs).
