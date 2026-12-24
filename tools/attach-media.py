#!/usr/bin/env python3
"""Scan sources/*/{graves,census,records}/ and attach each file to its person in tree.json,
matching the filename prefix (before -N.ext) to the person id. Rebuilds the media list from disk,
so it is safe to re-run after downloading more. Run: python3 -I tools/attach-media.py"""
import json, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND={"graves":"grave","census":"census","records":"record","facebook":"photo"}
# files saved from grave memorials that do not show a grave
OTHER={"portrait":"ramon-mobley-1 martha-osborn-1 milton-bottorff-2 john-h-derhake-1 loretta-derhake-1 loretta-derhake-2",
 "clipping":"peter-kuhns-2 jennie-bottorff-3 allen-f-walter-2 sarah-doney-2 ellen-wagner-2 david-rohn-sr-1 john-h-derhake-3",
 "record":"elias-kuhns-2 lydia-tagert-2 sarah-doney-3 ellen-wagner-3","photo":"ramon-mobley-3"}
OTHER={n:k for k,v in OTHER.items() for n in v.split()}

def process(datafile, lines):
    path=os.path.join(ROOT,"data",datafile)
    data=json.load(open(path))
    persons={p["id"]:p for p in data["persons"]}
    ids=sorted(persons, key=len, reverse=True)  # match longest id first
    media={}  # pid -> list of {type,file}
    for line in lines:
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
                media.setdefault(pid,[]).append({"type":OTHER.get(os.path.splitext(fn)[0],kind) if sub=="graves" else kind,"file":rel})
    for pid,p in persons.items():
        if pid in media: p["media"]=media[pid]
        elif "media" in p: del p["media"]
    json.dump(data,open(path,"w"),indent=2,ensure_ascii=False)
    print(f"{datafile}: attached media to {len(media)} persons; {sum(len(v) for v in media.values())} files")

process("tree.json", ("mobley-maternal","kuhns-paternal"))
process("rohn-clark.json", ("rohn-clark",))
