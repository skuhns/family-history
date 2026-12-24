#!/usr/bin/env python3
"""Regenerate the board's P / LINKS / SPOUSES / PSRC data blocks from data/tree.json.
Leaves SRC (inlaid document tiles), DSRC, and all layout/render code untouched.
Run after editing tree.json:  python3 -I tools/build-board.py
"""
import json, re, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tree=json.load(open(os.path.join(ROOT,"data","tree.json")))
rohn=json.load(open(os.path.join(ROOT,"data","rohn-clark.json")))
CLARK={"john-clark","kathleen-derhake","charles-clark","lillian-guinnane","mary-holthaus",
       "john-holthaus","kathleen-patris","david-clark","carissa-clark","katie-clark","laura-davis",
       "chris-davis","alissa-brunkhorst","conrad-brunkhorst","owen-davis","henry-davis","bennett-davis"}
for p in rohn["persons"]:
    if not p.get("sourceRefs"):
        if p["id"]=="karen-clark": p["sourceRefs"]=["SRC-clark-obit","SRC-rohn-obit"]
        else: p["sourceRefs"]=["SRC-clark-obit"] if p["id"] in CLARK else ["SRC-rohn-obit"]
PERSONS=tree["persons"]+rohn["persons"]
RELS=tree["relationships"]+rohn["relationships"]
assert len({p["id"] for p in PERSONS})==len(PERSONS), "duplicate ids across tree.json + rohn-clark.json"
ROHN_IDS=[p["id"] for p in rohn["persons"]]
ENGAGED=[[r["a"],r["b"]] for r in rohn["relationships"] if r.get("type")=="engaged"]
html_path=os.path.join(ROOT,"board","index.html")
html=open(html_path).read()
J=json.dumps  # JSON strings are valid JS strings

def person_js(p):
    parts=[f'name:{J(p["name"])}', f'sex:{J(p.get("sex","?"))}']
    b=(p.get("birth") or {}).get("date"); d=(p.get("death") or {}).get("date")
    if b: parts.append(f'birth:{J(b)}')
    if d: parts.append(f'death:{J(d)}')
    bp=(p.get("birth") or {}).get("place"); dp=(p.get("death") or {}).get("place")
    place = f"{bp} → {dp}" if bp and dp and bp!=dp else (bp or dp)
    if place: parts.append(f'place:{J(place)}')
    lv=p.get("living")
    if lv is True or lv=="likely": parts.append('living:"y"')
    elif lv=="unknown": parts.append('living:"?"')
    if p.get("collateral"): parts.append('collateral:true')
    if p.get("media"):
        m=[{"type":x["type"],"file":"../"+x["file"]} for x in p["media"]]
        parts.append("media:"+json.dumps(m))
    if p.get("facebook"): parts.append(f'fb:{J(p["facebook"])}')
    if p.get("notes"): parts.append(f'notes:{J(p["notes"])}')
    return f'  {J(p["id"])}:{{{",".join(parts)}}}'

P="const P={\n" + ",\n".join(person_js(p) for p in PERSONS) + "\n};"

links=[r for r in RELS if r["type"]=="parent-child"]
L="const LINKS=[\n" + ",\n".join(f'  [{J(r["parent"])},{J(r["child"])},{J(r["evidence"])}]' for r in links) + "\n];"

sp=[r for r in RELS if r["type"]=="spouse"]
S="const SPOUSES=[" + ",".join(f'[{J(r["a"])},{J(r["b"])}]' for r in sp) + "];"
S+="\nconst ROHN=new Set("+json.dumps(ROHN_IDS)+");"
S+="\nconst ENGAGED="+json.dumps(ENGAGED)+";"

def srcs(p):
    out=[]
    for s in p.get("sourceRefs",[]):
        out.append("oral" if s.startswith("oral") else s)
    return out
psrc_items=[f'{J(p["id"])}:{J(srcs(p))}' for p in PERSONS if p.get("sourceRefs")]
PS="const PSRC={" + ",".join(psrc_items) + "};"

# --- source registry (SREG): every catalogued source -> clickable link + class, for the panel ---
CLS={"oral testimony":"oral","tax assessment list":"primary","federal census":"primary",
     "ship manifest":"primary","naturalization":"primary","death certificate":"primary",
     "birth certificate":"primary","marriage record":"primary","civil registration":"primary",
     "probate":"primary","will":"primary","deed":"primary","draft registration":"primary",
     "published genealogy":"published","county history":"published",
     "cemetery transcription":"derivative","gravestone index":"derivative",
     "cemetery memorial set":"derivative","obituary":"derivative","user family tree":"derivative",
     "facebook (private)":"derivative","people-search aggregator (weak)":"derivative",
     "organization bio":"derivative"}
def sreg_entry(s):
    cls=s.get("class") or CLS.get(s.get("type",""),"derivative")
    e={"t":s.get("title",""),"kind":s.get("type",""),"cls":cls}
    if s.get("url"): e["url"]=s["url"]
    if s.get("localFile"): e["file"]="../"+s["localFile"]
    return e
CAT={}
for s in tree.get("sources",[])+rohn.get("sources",[]): CAT[s["id"]]=sreg_entry(s)
CAT["oral"]={"t":"Oral testimony — Samuel Kuhns, 2026","kind":"oral testimony","cls":"oral"}
SREG="const SREG="+json.dumps(CAT,ensure_ascii=False)+";"
PS=PS+"\n"+SREG

html=re.sub(r"const P=\{.*?\n\};", lambda m: P, html, count=1, flags=re.S)
# LINKS block (+ any SPOUSES/ROHN/ENGAGED already injected after it), then re-inject — idempotent
html=re.sub(r"const LINKS=\[.*?\n\];(?:\s*const SPOUSES=\[.*?\];)?(?:\s*const ROHN=new Set\(.*?\);)?(?:\s*const ENGAGED=.*?;)?",
            lambda m: L+"\n"+S, html, count=1, flags=re.S)
html=re.sub(r"const PSRC=\{.*?\};(?:\s*const SREG=\{.*?\};)?", lambda m: PS, html, count=1, flags=re.S)
open(html_path,"w").write(html)
print(f"board rebuilt: {len(PERSONS)} persons ({len(ROHN_IDS)} rohn-clark), {len(links)} parent-child links, {len(sp)} spouses")
