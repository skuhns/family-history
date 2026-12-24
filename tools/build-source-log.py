"""Merge the researchers' logs (JSON files given as arguments) into research/source-log.json and .md.
Each input has source_log:[{site,url,checked_for,result,notes}] and optionally directory_triage:[{site,url,useful,best_page,why}]."""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=f'{ROOT}/research/source-log.json'
log=json.load(open(OUT)) if os.path.exists(OUT) else {'pages':[],'directories':[]}
seen={(x['url'],x.get('checked_for')) for x in log['pages']};dirs={x['url'] for x in log['directories']}
for f in sys.argv[1:]:
    d=json.load(open(f))
    for x in d.get('source_log',[]):
        k=(x.get('url'),x.get('checked_for'))
        if k not in seen: seen.add(k);log['pages'].append({'area':os.path.basename(f)[:-5],**x})
    for x in d.get('directory_triage',[]):
        if x['url'] not in dirs: dirs.add(x['url']);log['directories'].append(x)
json.dump(log,open(OUT,'w'),indent=1,ensure_ascii=False)
c=lambda s:str(s or '').replace('|','/').replace('\n',' ')
m=['# Source log','',f"Every page opened in the search, including dead ends: {len(log['pages'])} entries. Built by `tools/build-source-log.py`.",'','## Genealogy directories','','| Site | Useful | Best page | Why |','|---|---|---|---|']
m+=[f"| [{c(x['site'])}]({x['url']}) | {'yes' if x['useful'] else 'no'} ({c(x.get('status'))}) | {c(x.get('best_page'))} | {c(x.get('why'))} |" for x in log['directories']]
for a in sorted({x['area'] for x in log['pages']}):
    m+=['',f'## {a}','','| Site | Looked for | Result | Notes |','|---|---|---|---|']
    m+=[f"| [{c(x.get('site'))}]({x.get('url')}) | {c(x.get('checked_for'))} | {c(x.get('result'))} | {c(x.get('notes'))} |" for x in log['pages'] if x['area']==a]
open(OUT[:-4]+'md','w').write('\n'.join(m)+'\n');print(len(log['pages']),'pages',len(log['directories']),'directories')
