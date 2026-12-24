# Family History Project

A long-running, source-traced genealogy → narrative history book, with an explorable
family-tree board. Everything lives on this machine. See `METHOD.md` for the workflow
and honesty rules (the contract).

## Layout
- `data/tree.json` — **source of truth.** Persons, relationships (each with an evidence
  rating + source refs), and sources. The board and the book both read from this.
- `sources/` — archived source documents, one folder per person (`<person-id>/`). Saved
  record images, PDFs, saved web pages (for link-rot survival), with a `sources.md`
  manifest per folder noting owner + reuse rights.
- `research/` — working notes per generation: the evidence log behind each link.
- `data/rohn-clark.json` — Madeline's family, same shape. `data/events.json`, `data/places.json`,
  `data/findagrave.json` — dated events, coordinates, grave memorials.
- `atlas/` — the interactive views: open `atlas/index.html`. Map, Lifelines, Graves, Tree, one year
  slider for all four. Works offline. How it is built: `atlas/README.md`.
- `research/source-log.md` — every page and directory checked, and what it gave.
- `board/` — the older single-page tree viewer.
- `maps/` — period maps and the family-migration map.
- `book/` — drafts and final layout (PDF / EPUB / print files).
- `PROGRESS.md` — running log + current state. **Read this first each session.**

## Rebuild
```
python3 -I tools/geocode.py <gazetteer dir>   # only when places change
python3 -I tools/build-atlas.py && python3 -I tests/test_atlas.py
python3 -I tools/build-board.py && python3 -I tools/export-gedcom.py
```

## Resuming a session
1. Read `PROGRESS.md` (current state, next action, open questions).
2. Read `METHOD.md` (the contract).
3. `data/tree.json` is authoritative — reconcile anything against it.
