#!/usr/bin/env python3
"""Resolve place strings to coordinates offline -> data/places.json.
usage: python3 -I tools/geocode.py <dir with US Census 2023 gazetteer .txt files>
A town is accepted only if it lies within 70 km of the county named in the string.
Anything unresolved is printed and left out; nothing is guessed."""
import json,re,sys,os,math,csv
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G=sys.argv[1]
ST=dict(zip("Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada New_Hampshire New_Jersey New_Mexico New_York North_Carolina North_Dakota Ohio Oklahoma Oregon Pennsylvania Rhode_Island South_Carolina South_Dakota Tennessee Texas Utah Vermont Virginia Washington West_Virginia Wisconsin Wyoming".split(),"AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()))
ST={k.replace('_',' '):v for k,v in ST.items()}; ST['District of Columbia']='DC'; AB={v:k for k,v in ST.items()}
STC={'PA':(40.9,-77.8),'IN':(39.9,-86.3),'IL':(40.0,-89.2),'MO':(38.4,-92.5),'KS':(38.5,-98.4),'MD':(39.05,-76.8),'TN':(35.85,-86.4),'OH':(40.3,-82.8),'KY':(37.5,-85.3),'NJ':(40.2,-74.6),'VA':(37.5,-78.8),'IA':(42.0,-93.5),'NE':(41.5,-99.8)}
# not in the Census files: historic, unincorporated, or abroad (coordinates of the settlement itself)
HAND={
 'Caccamo':(37.932,13.664,'town','Caccamo, Sicily'),'Bohemia':(49.9,14.6,'region','Bohemia'),
 'Germany':(51.2,10.4,'country','Germany'),'County Clare':(52.86,-8.98,'county','Co. Clare, Ireland'),
 'Lake Township, Cook':(41.79,-87.65,'township','Lake Township (now Chicago’s South Side)'),
 'Siesholtzville':(40.473,-75.586,'town','Siesholtzville, PA'),'Cedarbrook':(40.609,-75.560,'town','Cedarbrook, South Whitehall Twp., PA'),
 'Fogelsville':(40.583,-75.632,'town','Fogelsville, PA'),
 'Preston, Waterloo':(43.392,-80.353,'town','Preston, Ontario'),'Erwitte':(51.614,8.340,'town','Erwitte, Westphalia'),'Wesuwe':(52.758,7.212,'town','Wesuwe, Emsland'),'Connecticut, USA':(41.65,-72.73,'state','Connecticut'),'Texas, USA':(31.26,-98.55,'state','Texas'),'Austria':(47.6,14.1,'country','Austria'),'Italy':(42.8,12.8,'country','Italy'),'Termini Imerese':(37.985,13.696,'town','Termini Imerese, Sicily'),'Colmberg':(49.355,10.409,'town','Colmberg, near Ansbach'),'Pfungstadt':(49.794,8.588,'town','Pfungstadt, Hesse'),'Ittlingen':(49.196,8.927,'town','Ittlingen, near Heilbronn'),'Ireland':(53.4,-7.9,'country','Ireland'),
 'Bath, Northampton':(40.726,-75.394,'town','Bath, PA'),
 'Heetberg':(52.943,7.835,'township','Heetberg, Markhausen parish, Oldenburg'),'Altenoythe':(53.035,7.881,'town','Altenoythe, Oldenburg'),
 'Hohefeld':(53.039,7.901,'town','Hohefeld, Altenoythe parish, Oldenburg'),'Friesoythe':(53.021,7.859,'town','Friesoythe, Oldenburg'),
 'Orefield':(40.627,-75.590,'town','Orefield, PA')}
def rows(f):
    with open(os.path.join(G,f),encoding='utf8') as h:
        for r in csv.reader(h,delimiter='\t'): yield [x.strip() for x in r]
CO={(r[0],re.sub(r' (County|Parish|city)$','',r[3]).lower()):(float(r[-2]),float(r[-1])) for r in list(rows('2023_Gaz_counties_national.txt'))[1:]}
TW,PL={},{}
for r in list(rows('2023_Gaz_cousubs_national.txt'))[1:]: TW.setdefault((r[0],re.sub(r' (township|town|borough|city|charter township|district|precinct).*$','',r[3]).lower()),[]).append((float(r[-2]),float(r[-1])))
for r in list(rows('2023_Gaz_place_national.txt'))[1:]: PL.setdefault((r[0],re.sub(r' (city|town|village|borough|CDP|city \(balance\)|municipality).*$','',r[3]).lower()),[]).append((float(r[-2]),float(r[-1])))
def km(a,b):
    p,q=math.radians(a[0]),math.radians(b[0]); d=math.sin((q-p)/2)**2+math.cos(p)*math.cos(q)*math.sin(math.radians(b[1]-a[1])/2)**2
    return 12742*math.asin(math.sqrt(d))
def resolve(s):
    for k,v in HAND.items():
        if s.startswith(k): return dict(lat=v[0],lon=v[1],prec=v[2],name=v[3])
    t=re.sub(r'\([^)]*\)','',s); t=re.sub(r'\bTwp\.?','Township',t); t=re.sub(r'\bCo\.','County',t)
    parts=[x.strip() for x in t.split(',') if x.strip() and x.strip() not in('USA','United States')]
    parts=[re.sub(r' area$','',x) for x in parts]
    if not parts: return None
    st=ST.get(parts[-1]) or (parts[-1] if parts[-1] in AB else None)
    if not st: return None
    rest=parts[:-1]; cty=next((re.sub(r' County$','',x) for x in rest if x.endswith(' County')),None)
    town=next((x for x in rest if not x.endswith(' County')),None)
    cc=CO.get((st,cty.lower().replace('saint ','st. '))) if cty else None
    if town:
        base=re.sub(r'^(City|Town|Village) of ','',town); tw=base.endswith(' Township'); b=re.sub(r' Township$','',base).lower().replace('saint ','st. ')
        c=(TW if tw else PL).get((st,b)) or (TW if not tw else {}).get((st,b)) or []
        if cc: c=[x for x in c if km(x,cc)<70]
        if len(c)>1 and cc: c=sorted(c,key=lambda x:km(x,cc))[:1]
        if len({(round(x[0],1),round(x[1],1)) for x in c})==1: return dict(lat=c[0][0],lon=c[0][1],prec='township' if tw else 'town',name=f"{base.replace('Township','Twp.')}, {st}")
        if not cc: return None if town else None
        return dict(lat=cc[0],lon=cc[1],prec='county',name=f"{cty} Co., {st}",note=f"'{town}' not located; shown at county level")
    if cc: return dict(lat=cc[0],lon=cc[1],prec='county',name=f"{cty} Co., {st}")
    if st in STC: return dict(lat=STC[st][0],lon=STC[st][1],prec='state',name=AB[st])
def main():
    S=set()
    for f in('tree','rohn-clark'):
        for p in json.load(open(f'{ROOT}/data/{f}.json'))['persons']:
            for e in('birth','death'): S.add((p.get(e) or {}).get('place'))
    S|={e['place'] for e in json.load(open(f'{ROOT}/data/events.json'))}
    fg=f'{ROOT}/data/findagrave.json'
    if os.path.exists(fg):
        d=json.load(open(fg))
        for m in d['mem'].values(): S|={m.get('bp'),m.get('dp')}
        for c in d['cem'].values(): S.add(', '.join(x for x in(c.get('city'),c.get('county'),c.get('state')) if x))
    out,miss={},[]
    for s in sorted(x for x in S if x):
        r=resolve(s)
        if r: out[s]=r
        else: miss.append(s)
    json.dump(out,open(f'{ROOT}/data/places.json','w'),indent=1,ensure_ascii=False)
    print(len(out),'placed;',len(miss),'unresolved:'); [print('  ',m) for m in miss]
    [print('   county fallback:',k,'->',v['note']) for k,v in out.items() if 'note' in v]
main()
