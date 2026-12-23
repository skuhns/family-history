#!/usr/bin/env python3
"""Scan sources/*/{graves,census,records}/ and attach each file to its person in tree.json,
matching the filename prefix (before -N.ext) to the person id. Rebuilds the media list from disk,
so it is safe to re-run after downloading more. Run: python3 -I tools/attach-media.py"""
import json, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tree=json.load(open(os.path.join(ROOT,"data","tree.json")))
persons={p["id"]:p for p in tree["persons"]}
ids=sorted(persons, key=len, reverse=True)  # match longest id first

KIND={"graves":"grave","census":"census","records":"record"}
media={}  # pid -> list of {type,file}
for line in ("mobley-maternal","kuhns-paternal"):
    for sub,kind in KIND.items():
        d=os.path.join(ROOT,"sources",line,sub)
        if not os.path.isdir(d): continue
        for fn in sorted(os.listdir(d)):
            if fn.startswith("."): continue
            stem=re.sub(r"-\d+(\.\w+)$", r"\1", fn)       # drop -N index
            prefix=os.path.splitext(stem)[0]
            pid=next((i for i in ids if prefix==i), None)  # exact id match
            if not pid: continue
            rel=f"sources/{line}/{sub}/{fn}"
            media.setdefault(pid,[]).append({"type":kind,"file":rel})

for pid,p in persons.items():
    if pid in media: p["media"]=media[pid]
    elif "media" in p: del p["media"]

json.dump(tree,open(os.path.join(ROOT,"data","tree.json"),"w"),indent=2,ensure_ascii=False)
print(f"attached media to {len(media)} persons; {sum(len(v) for v in media.values())} files")
