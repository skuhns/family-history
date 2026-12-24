#!/usr/bin/env python3
"""Export the project's JSON trees to a single GEDCOM 5.5.1 file (family-history.ged).

The rich JSON (data/tree.json + data/rohn-clark.json) stays the source of truth — it
carries evidence tiers, source refs and inlaid documents that GEDCOM has no native slot
for. This writer emits standard INDI/FAM records so the data is portable to Ancestry,
FamilySearch, Gramps, etc., and preserves our evidence rating on each parentage as a
NOTE under the child's FAMC link. Run with: python3 -I tools/export-gedcom.py
"""
import json, re, sys, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ["data/tree.json", "data/rohn-clark.json"]
OUT = ROOT / "family-history.ged"

def load():
    persons, rels = {}, []
    for f in FILES:
        d = json.loads((ROOT / f).read_text())
        for p in d["persons"]:
            persons.setdefault(p["id"], p)
        rels += d["relationships"]
    return persons, rels

def gid(prefix, key, cache):
    if key not in cache:
        cache[key] = f"@{prefix}{len(cache)+1}@"
    return cache[key]

def name_parts(name):
    """Split 'First "Nick" (Maiden) Last' into GEDCOM given + /surname/."""
    n = re.sub(r'"[^"]*"', "", name).strip()           # drop nicknames
    maiden = re.search(r"\(([^)]+)\)", n)
    n2 = re.sub(r"\([^)]*\)", "", n).strip()
    toks = n2.split()
    if maiden:
        sur = maiden.group(1).strip()
        given = " ".join(toks)
    elif len(toks) >= 2:
        sur = toks[-1]; given = " ".join(toks[:-1])
    else:
        sur = ""; given = n2
    return given.strip(), sur.strip()

def date_line(val):
    if not val:
        return None
    # pass ISO or free-form through; GEDCOM tolerates free text in DATE loosely
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})$", str(val))
    if m:
        mon = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][int(m.group(2))-1]
        return f"{int(m.group(3))} {mon} {m.group(1)}"
    m = re.match(r"^(\d{4})$", str(val))
    if m:
        return val
    return str(val)

def main():
    persons, rels = load()
    icache, fcache = {}, {}
    # families keyed by frozenset of parents; collect children + evidence
    fams = {}
    spouse_pairs = []
    for r in rels:
        if r["type"] == "parent-child":
            fams.setdefault(("P", r["child"]), None)  # ensure child known
    # Build FAM units: group parent-child by the child's set of parents
    child_parents = {}
    child_ev = {}
    for r in rels:
        if r["type"] == "parent-child":
            child_parents.setdefault(r["child"], []).append(r["parent"])
            child_ev[(r["parent"], r["child"])] = r.get("evidence", "stated")
    spouse_of = {}
    for r in rels:
        if r["type"] == "spouse":
            spouse_of.setdefault(r["a"], set()).add(r["b"])
            spouse_of.setdefault(r["b"], set()).add(r["a"])

    # family unit = a couple (or single parent) + their shared children
    units = {}   # key -> {"parents": tuple, "children": [ids]}
    def ukey(parents_tuple):
        return tuple(sorted(parents_tuple))
    for child, ps in child_parents.items():
        k = ukey(ps)
        u = units.setdefault(k, {"parents": k, "children": []})
        u["children"].append(child)
    # also emit couples with no recorded children
    for r in rels:
        if r["type"] == "spouse":
            k = ukey((r["a"], r["b"]))
            units.setdefault(k, {"parents": k, "children": []})

    # assign FAM ids
    for k in units:
        gid("F", k, fcache)
    # map: which FAM is a person a child of / spouse in
    famc = {}   # person -> fam id (as child)
    fams_of = {}  # person -> set(fam ids as spouse)
    for k, u in units.items():
        fam_id = fcache[k]
        for p in u["parents"]:
            fams_of.setdefault(p, set()).add(fam_id)
        for c in u["children"]:
            famc[c] = fam_id

    for pid in persons:
        gid("I", pid, icache)

    lines = ["0 HEAD", "1 SOUR family-history", "2 NAME Sam Kuhns family history",
             "1 GEDC", "2 VERS 5.5.1", "2 FORM LINEAGE-LINKED", "1 CHAR UTF-8",
             f"1 DATE {datetime.date.today():%d %b %Y}".upper()]

    for pid, p in persons.items():
        iid = icache[pid]
        given, sur = name_parts(p["name"])
        lines.append(f"0 {iid} INDI")
        lines.append(f"1 NAME {given} /{sur}/")
        sex = (p.get("sex") or "").upper()
        if sex in ("M", "F"):
            lines.append(f"1 SEX {sex}")
        b = p.get("birth") or {}
        bd = date_line(b.get("date") if isinstance(b, dict) else b)
        bp = (b.get("place") if isinstance(b, dict) else None) or p.get("place")
        if bd or bp:
            lines.append("1 BIRT")
            if bd: lines.append(f"2 DATE {bd}")
            if bp: lines.append(f"2 PLAC {bp}")
        d = p.get("death") or {}
        dd = date_line(d.get("date") if isinstance(d, dict) else d)
        dp = d.get("place") if isinstance(d, dict) else None
        if dd or dp:
            lines.append("1 DEAT")
            if dd: lines.append(f"2 DATE {dd}")
            if dp: lines.append(f"2 PLAC {dp}")
        if p.get("notes"):
            note = str(p["notes"]).replace("\n", " ")
            lines.append(f"1 NOTE {note}")
        if pid in famc:
            fam_id = famc[pid]
            lines.append(f"1 FAMC {fam_id}")
            # preserve our evidence tier for this parentage
            evs = sorted({child_ev.get((par, pid), "stated")
                          for par in units[[k for k in units if fcache[k]==fam_id][0]]["parents"]})
            lines.append(f"2 NOTE evidence: {', '.join(evs)}")
        for fam_id in sorted(fams_of.get(pid, ())):
            lines.append(f"1 FAMS {fam_id}")

    for k, u in units.items():
        fam_id = fcache[k]
        lines.append(f"0 {fam_id} FAM")
        ps = list(u["parents"])
        husb = next((x for x in ps if (persons.get(x, {}).get("sex") or "").upper() == "M"), None)
        wife = next((x for x in ps if (persons.get(x, {}).get("sex") or "").upper() == "F"), None)
        rest = [x for x in ps if x not in (husb, wife)]
        if husb: lines.append(f"1 HUSB {icache[husb]}")
        if wife: lines.append(f"1 WIFE {icache[wife]}")
        for x in rest:  # unknown-sex parent
            lines.append(f"1 HUSB {icache[x]}")
        for c in u["children"]:
            lines.append(f"1 CHIL {icache[c]}")

    lines.append("0 TRLR")
    OUT.write_text("\n".join(lines) + "\n")
    print(f"wrote {OUT.relative_to(ROOT)}: {len(persons)} individuals, {len(units)} families")

if __name__ == "__main__":
    main()
