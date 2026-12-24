"""Data tests. Run: python3 -I tests/test_atlas.py   (after tools/build-atlas.py)"""
import json,os,unittest,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def j(f): return json.load(open(os.path.join(ROOT,f)))
T,R=j('data/tree.json'),j('data/rohn-clark.json')
A=json.loads(open(os.path.join(ROOT,'atlas/data/atlas.js')).read().split('=',1)[1].rstrip(';\n'))
P={p['id']:p for p in A['people']}; RAW={p['id']:p for d in(T,R) for p in d['persons']}
class Source(unittest.TestCase):
    def test_refs_exist(self):
        for d in(T,R):
            ids={s['id'] for s in d['sources']}
            for p in d['persons']:
                for s in p.get('sourceRefs',[]): self.assertTrue(s in ids or s.startswith('oral'),(p['id'],s))
    def test_places_are_places(self):
        for p in RAW.values():
            for e in('birth','death'): self.assertNotIn('not listed',(p.get(e) or {}).get('place') or '',p['id'])
    def test_no_invented_birthplace(self):
        for i in('joseph-stanfa-sr','gloria-bova-stanfa'): self.assertFalse(RAW[i].get('birth'),i)
    def test_leads_not_cited_as_evidence(self):
        for d in(T,R):
            for l in d['leads']:
                for i in l['persons']: self.assertNotIn(l['source'],RAW[i].get('sourceRefs',[]))
    def test_obituary_on_right_lewis(self):
        self.assertIn('SRC-mobley-obit-1902',RAW['lewis-mobley']['sourceRefs']); self.assertNotIn('SRC-mobley-obit-1902',RAW['johnlewis-mobley']['sourceRefs'])
    def test_jonathan_dates_match_his_stone(self):
        self.assertEqual((RAW['jonathan-kuhns']['birth']['date'],RAW['jonathan-kuhns']['death']['date']),('1797-03-15','1881-09-26'))
    def link(self,p,c): return next((r for r in T['relationships'] if r.get('parent')==p and r.get('child')==c),{})
    def test_jonathan_is_philips_heir(self):
        r=self.link('john-phillip-kuntz','jonathan-kuhns'); self.assertEqual(r['evidence'],'proven'); self.assertIn('SRC-kz-philip-estate',r['sourceRefs'])
    def test_catharina_is_george_steiningers_heir(self):
        r=self.link('george-steininger','maria-steininger'); self.assertEqual(r.get('evidence'),'proven'); self.assertIn('SRC-kz-steininger-heirs',r['sourceRefs'])
    def test_jonathan_and_judith_share_christopher_stettler(self):
        up=lambda i:{i}.union(*[up(r['parent']) for r in T['relationships'] if r.get('child')==i])
        self.assertIn('christopher-stettler',up('jonathan-kuhns')&up('judith-lichtenwalner'))
    def test_theobalds_ship_is_not_asserted(self): self.assertNotIn('Landed at Philadelphia on the Phoenix',RAW['theobald-kuntz']['notes'])
    def test_no_duplicate_anna_davidheiser(self): self.assertNotIn('anna-debertheiser-wisser',RAW)
    def test_kloppenburg_reaches_altenoythe(self):
        up={}
        for r in R['relationships']:
            if r['type']=='parent-child': up.setdefault(r['child'],set()).add(r['parent'])
        self.assertIn('johann-lucas-cloppenburg',up.get('henry-kloppenburg-sr',()))
    def test_relationships_point_at_people(self):
        for d in(T,R):
            for r in d['relationships']:
                for k in('parent','child','a','b'):
                    if k in r: self.assertIn(r[k],RAW,r)
    def test_wisser_father_is_daniel(self):
        self.assertEqual({r['parent'] for r in T['relationships'] if r.get('child')=='jacob-wisser'},{'daniel-wisser'})
    def test_stanfa_bova_siblings(self):
        par=lambda c:{r['parent'] for r in R['relationships'] if r.get('child')==c}
        self.assertEqual(par('filippa-stanfa-bova'),par('joseph-stanfa-sr')); self.assertEqual(par('ignazio-bova'),par('gloria-bova-stanfa'))
    def test_at_most_two_parents(self):
        n={}
        for d in(T,R):
            for r in d['relationships']:
                if r['type']=='parent-child': n[r['child']]=n.get(r['child'],0)+1
        self.assertFalse({k:v for k,v in n.items() if v>2})
    def test_every_cited_source_exists(self):
        S={s['id'] for d in(T,R) for s in d['sources']}
        for d in(T,R):
            for x in d['persons']+d['relationships']:
                for s in x.get('sourceRefs',[]): self.assertIn(s,S,x.get('id') or x)
class Atlas(unittest.TestCase):
    def test_each_memorial_is_one_person(self):
        F=j('data/findagrave.json')['mem']; ids=[m['mid'] for m in F.values()]
        self.assertEqual(len(ids),len(set(ids)))
    def test_graves_have_coordinates(self):
        g=[p for p in P.values() if p.get('grave')]; self.assertGreater(len(g),150)
        for p in g: self.assertIn(p['grave']['cem'],A['cemeteries'])
    def test_unproven_hinges(self):
        self.assertEqual(P['edward-dorsey-immigrant']['hinge']['child'],'ruth-mobley'); self.assertEqual(P['john-mobberly-jr']['hinge']['parent'],'thomas-mobberley-d1769')
        self.assertNotIn('hinge',P['jacob-liechtenwaller'])
    def test_memorial_only_people_are_placed(self): self.assertIn('birth',[e['type'] for e in P['david-rohn-sr']['events']])
    def test_buck_line_warns(self): self.assertEqual(P['freegift-chamberlain']['hinge']['child'],'esther-buck')
    def test_before_dates(self): self.assertEqual(P['jacob-liechtenwaller']['d']['text'],'before 1733')
    def test_everyone_present(self): self.assertEqual(set(P),set(RAW))
    def test_living_are_private(self):
        for i,p in P.items():
            if RAW[i].get('living') in(True,'likely','unknown'): self.assertTrue(p['living'],i)
            if p['living']:
                for k in('b','d','events','photos','notes','grave'): self.assertFalse(p.get(k),(i,k))
    def test_events_cited_and_placed(self):
        for p in P.values():
            for e in p['events']:
                self.assertIn(e['place'],A['places'],p['id']); self.assertTrue(e['src'],(p['id'],e))
                for s in e['src']: self.assertIn(s,A['sources'],(p['id'],s))
    def test_coordinates_sane(self):
        for k,v in A['places'].items():
            us=-125<v['lon']<-66 and 24<v['lat']<50; eu=-11<v['lon']<25 and 36<v['lat']<56
            self.assertTrue(us or eu,(k,v))
    def test_life_order(self):
        for p in P.values():
            if p.get('b') and p.get('d') and p['b'].get('y') and p['d'].get('y'): self.assertTrue(0<=p['d']['y']-p['b']['y']<=110,p['id'])
    def test_events_within_life(self):
        for p in P.values():
            for e in p['events']:
                if e['type'] in('residence','marriage') and e.get('y'):
                    if p.get('b'): self.assertGreaterEqual(e['y'],p['b']['y']-2,p['id'])
                    if p.get('d'): self.assertLessEqual(e['y'],p['d']['y'],p['id'])
    def test_parents_older(self):
        for p in P.values():
            for q in p['parents']:
                a,b=(P[q['id']].get('b') or {}).get('y'),(p.get('b') or {}).get('y')
                if a and b: self.assertTrue(12<=b-a<=75,(q['id'],a,p['id'],b))
    def test_saved_records_link_to_their_source(self):
        import glob
        L={s['localFile']:s for d in(T,R) for s in d['sources'] if s.get('localFile')}
        shown={x['file'][3:]:x for p in P.values() for x in p.get('photos',[])}
        for f in glob.glob(ROOT+'/sources/*/records/*.jpg'):
            f=os.path.relpath(f,ROOT); self.assertTrue(L.get(f,{}).get('url'),f); self.assertIn(f,shown); self.assertTrue(shown[f].get('src'),f)
    def test_philips_children(self):
        k={r['child'] for r in T['relationships'] if r.get('parent')=='john-phillip-kuntz'}
        self.assertEqual(k,{'henry-kuntz-1787','elizabeth-kuntz-stetler','daniel-kuntz-1791','george-kuntz-philip','jonathan-kuhns','catharine-steininger','anna-maria-kuntz-hoffman'})
    def test_photos_exist(self):
        for p in P.values():
            for m in p['photos']:
                for k in('file','thumb'): self.assertTrue(os.path.exists(os.path.join(ROOT,'atlas',m[k])),m[k])
unittest.main(verbosity=1)
