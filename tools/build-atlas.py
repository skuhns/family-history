#!/usr/bin/env python3
"""Build atlas/data/atlas.js from data/*.json.  Run: python3 -I tools/build-atlas.py
Living or possibly living people keep a name and their family links only: no dates, places, notes or photos."""
import json,re,os,subprocess
from collections import deque
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
j=lambda f:json.load(open(os.path.join(ROOT,'data',f)))
T,R,EV,PL=j('tree.json'),j('rohn-clark.json'),j('events.json'),j('places.json')
FG=j('findagrave.json') if os.path.exists(ROOT+'/data/findagrave.json') else {'mem':{},'cem':{}}
RAW={p['id']:p for d in(T,R) for p in d['persons']}; RELS=T['relationships']+R['relationships']
MON={m:i+1 for i,m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
def date(s):
    """-> {y, approx, iso, text} or None"""
    s=(s or '').strip(); m=re.search(r'(1[5-9]|20)\d\d',s)
    if not m: return None
    y=int(m[0]); q=re.match(r'(bef|aft)\b',s) or re.match(r'(bet)\b',s)
    if q: return {'y':y,'approx':True,'text':{'bef':'before ','aft':'after ','bet':'c. '}[q[1]]+str(y)}
    if s.startswith('bapt'): return {'y':y,'approx':True,'text':f'baptised {y}'}
    ap=bool(re.search(r'abt|\?|c\.|unknown',s)); iso=re.fullmatch(r'\d{4}-\d\d-\d\d',s)
    f=re.match(r'(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})',s)
    if f: s2=f"{f[3]}-{MON[f[2]]:02}-{int(f[1]):02}"; iso=True
    else: s2=s
    if iso:
        Y,M,D=s2.split('-'); return {'y':int(Y),'iso':s2,'text':f"{int(D)} {list(MON)[int(M)-1]} {Y}"}
    return {'y':y,'approx':True,'text':f'c. {y}'} if ap else {'y':y,'text':str(y)}
kids,pars,sps={},{},{}
for r in RELS:
    if r['type']=='parent-child': kids.setdefault(r['parent'],[]).append(r['child']); pars.setdefault(r['child'],[]).append({'id':r['parent'],'ev':r.get('evidence') or 'likely'})
    elif r['type'] in('spouse','engaged'): sps.setdefault(r['a'],[]).append(r['b']); sps.setdefault(r['b'],[]).append(r['a'])
def living(p):
    l=p.get('living')
    if l is not None: return l is not False
    if (p.get('death') or {}).get('date'): return False
    b=date((p.get('birth') or {}).get('date'))
    if b: return b['y']>1926
    return not any((date((RAW[k].get('birth') or {}).get('date')) or {'y':9999})['y']<1950 or kids.get(k) for k in kids.get(p['id'],[]))
# ---- family line and generation
def flood(start,block):
    seen={start}; q=deque([start])
    while q:
        x=q.popleft()
        for n in [k for k in kids.get(x,[])]+[a['id'] for a in pars.get(x,[])]+sps.get(x,[]):
            if n not in seen and n not in block: seen.add(n); q.append(n)
    return seen
roots={'kuhns':'kevin-kuhns','mobley':'ramona-mobley'}
mad=[a['id'] for a in pars['madeline-rohn']]; roh=next(i for i in mad if 'rohn' in i and 'karen' not in i); cla=next(i for i in mad if i!=roh)
roots.update(rohn=roh,clark=cla)
shared=set(kids[roots['kuhns']])|set(kids[roh])
line={}
for b,r in roots.items():
    for i in flood(r,shared|{v for v in roots.values() if v!=r}): line.setdefault(i,b)
for i in shared: line.setdefault(i,'kuhns' if i in kids[roots['kuhns']] else 'rohn')
for i in RAW: line.setdefault(i,'rohn' if i in {p['id'] for p in R['persons']} else 'kuhns')
gen={'sam-kuhns':0,'madeline-rohn':0}; q=deque(gen)
while q:
    x=q.popleft()
    for n,d in [(k,-1) for k in kids.get(x,[])]+[(a['id'],1) for a in pars.get(x,[])]+[(s,0) for s in sps.get(x,[])]:
        if n not in gen: gen[n]=gen[x]+d; q.append(n)
direct=set(); st=['sam-kuhns','madeline-rohn']
while st:
    x=st.pop(); direct.add(x); st+=[a['id'] for a in pars.get(x,[])]
# ---- weakest link between each direct ancestor and Sam or Madeline, by the best-supported path
RK={'proven':0,'likely':1,'tree-claim':2,'weak':3}; via={'sam-kuhns':(0,None),'madeline-rohn':(0,None)}; ch=True
while ch:
    ch=False
    for c,ps in pars.items():
        if c not in via: continue
        for a in ps:
            w=RK.get(a['ev'],1); n=(w,c,a['id']) if w>via[c][0] else via[c]
            if a['id'] not in via or n[0]<via[a['id']][0]: via[a['id']]=n; ch=True
# ---- places, sources
CLS={'oral testimony':'oral'}
sources={'oral':{'t':'Family testimony, Sam Kuhns','cls':'oral'}}
for s in T['sources']+R['sources']:
    e={'t':s.get('title',''),'kind':s.get('type',''),'cls':'oral' if 'oral' in (s.get('class') or '') else s.get('class') or CLS.get(s.get('type'),'derivative')}
    if s.get('url'): e['url']=s['url']
    if s.get('localFile'): e['file']='../'+s['localFile']
    sources[s['id']]=e
SAVED={s['localFile']:s['id'] for s in T['sources']+R['sources'] if s.get('localFile')}
places,cems,unplaced={},{},[]
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def place(s):
    v=PL.get(s or '')
    if not v: return None
    k=slug(v['name']); places.setdefault(k,{x:v[x] for x in('name','lat','lon','prec')}); return k
for c,v in FG['cem'].items():
    town=PL.get(', '.join(x for x in(v.get('city'),v.get('county'),v.get('state')) if x)); g=v.get('a') or v.get('b')
    if g: lat,lon,pr=float(g[0]),float(g[1]),'exact'
    elif town: lat,lon,pr=town['lat'],town['lon'],town['prec']
    else: continue
    k='cem-'+c; loc=', '.join(x for x in(v.get('city'),v.get('state')) if x)
    places[k]={'name':v['name'],'lat':lat,'lon':lon,'prec':pr}
    cems[k]={'name':v['name'],'loc':loc,'url':f'https://www.findagrave.com/cemetery/{c}'}
def thumb(f):
    t='thumbs/'+slug(f)+'.jpg'; o=f'{ROOT}/atlas/{t}'
    if not os.path.exists(o): subprocess.run(['sips','-s','format','jpeg','-Z','520',f'{ROOT}/{f}','--out',o],capture_output=True)
    return t
people=[]; conflicts=[]
for i,p in RAW.items():
    L=living(p); q=dict(id=i,name=p['name'],sex=p.get('sex','?'),line=line[i],gen=gen.get(i),direct=i in direct,living=L,
        parents=pars.get(i,[]),children=sorted(set(kids.get(i,[]))),spouses=sorted(set(sps.get(i,[]))),src=[],events=[],photos=[])
    people.append(q)
    if L: continue
    if via.get(i,(0,))[0]>1: q['hinge']={'child':via[i][1],'parent':via[i][2],'ev':[k for k,v in RK.items() if v==via[i][0]][0]}
    q['src']=[('oral' if s.startswith('oral') else s) for s in p.get('sourceRefs',[])]
    if p.get('notes'): q['notes']=p['notes']
    m=FG['mem'].get(i); fs=None
    if m:
        fs='FG-'+m['mid']; sources[fs]={'t':f"Find a Grave memorial {m['mid']}: {(m.get('name') or p['name']).split(chr(10))[0]}",'kind':'cemetery memorial','cls':'derivative','url':f"https://www.findagrave.com/memorial/{m['mid']}"}
        q['src'].append(fs)
    for k,e,fd,fp in(('b','birth','birth','bp'),('d','death','death','dp')):
        r=p.get(e) or {}; a=date(r.get('date')); own=q['src'][:1] or None
        f=date((m or {}).get(fd)); src=[s for s in q['src'] if s!=fs] or ([fs] if fs else [])
        if f and (not a or (not a.get('iso') and abs(a['y']-f['y'])<=(1 if a.get('approx') else 0))): a,src=f,[fs]
        elif f and a and f['y']!=a['y'] : conflicts.append((i,e,a['text'],f['text'])); q.setdefault('conflicts',[]).append(f"{e.title()}: {a['text']} here, {f['text']} on Find a Grave")
        if a: q[k]=a
        pl,ps=place(r.get('place')),[s for s in q['src'] if s!=fs] or ([fs] if fs else [])
        fpl=place((m or {}).get(fp)); rank=dict(exact=0,town=1,township=1,county=2,state=3,region=3,country=4)
        if fpl and (not pl or rank[places[fpl]['prec']]<rank[places[pl]['prec']]): pl,ps=fpl,[fs]
        if pl and ps: q['events'].append({'type':e,**({'y':a['y'],'approx':a.get('approx',False)} if a else {}),'text':a['text'] if a else 'date unknown','place':pl,'src':ps})
        elif r.get('place'): unplaced.append((i,r['place']))
    for e in EV:
        if i in e['persons']: q['events'].append({'type':e['type'],'y':int(e['date'][:4]),'text':e['label'],'place':place(e['place']),'src':[e['source']]})
    if m and m.get('cemUrl'):
        c=re.search(r'cemetery/(\d+)',m['cemUrl'])
        k='cem-'+c[1] if c else None
        if k in cems:
            q['grave']={'cem':k,'url':sources[fs]['url'],**({'plot':m['plot']} if m.get('plot') else {})}
            q['events'].append({'type':'burial',**({'y':q['d']['y'],'approx':q['d'].get('approx',False)} if q.get('d') else {}),'text':'Buried at '+cems[k]['name'],'place':k,'src':[fs]})
    q['events'].sort(key=lambda e:(e.get('y') or (0 if e['type']=='birth' else 9999),['birth','marriage','immigration','residence','death','burial'].index(e['type'])))
    q['photos']=[{'type':x['type'],'file':'../'+x['file'],'thumb':thumb(x['file']),**({'src':SAVED[x['file']]} if x['file'] in SAVED else {})} for x in p.get('media') or []]
used={e['place'] for p in people for e in p['events']}
out={'people':people,'places':{k:v for k,v in places.items() if k in used},'cemeteries':{k:v for k,v in cems.items() if k in used},'sources':sources}
open(ROOT+'/atlas/data/atlas.js','w').write('window.ATLAS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
dead=[p for p in people if not p['living']]
print(len(people),'people;',len(people)-len(dead),'private;',len(dead),'shown with details;',sum(bool(p['events']) for p in dead),'mapped;',sum(bool(p.get('grave')) for p in dead),'graves in',len(out['cemeteries']),'cemeteries;',len(out['places']),'places')
from collections import Counter; print(Counter(p['line'] for p in people),Counter(p['gen'] for p in people))
print('date conflicts with Find a Grave:',conflicts); print('not placed:',unplaced)
