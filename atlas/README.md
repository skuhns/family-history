# Atlas
Interactive views of the family data. Open `atlas/index.html` in a browser; no server or network needed.

Rebuild after editing `data/*.json`: `python3 -I tools/build-atlas.py && python3 -I tests/test_atlas.py`
New place names: `python3 -I tools/geocode.py <US Census gazetteer dir>` first.

Living and possibly living people keep only a name and family links.

## View contract
`Atlas.register({id,label,note,mount(el),enter(),leave(),year(y),select(id,was),hover(id),filter(),play(on),resize()})`
Only `id,label,mount,enter` are required. Each view owns `js/views/<id>.js` and `css/<id>.css`; every CSS rule starts with `.view-<id>`.
- `mount(el)` runs once; draw furniture into `el` (full viewport, sits under the header, legend, panel and time bar).
- `enter()` runs on every switch in; `year/select/hover/filter/resize` run only while the view is active, so `enter` must re-read `Atlas.state`.
- People are never drawn by a view. Call `Atlas.dots.move(p=>({x,y,r,o,hollow})|null,{duration,stagger,bow})` for animated moves and `Atlas.dots.set(fn)` during pan/zoom or per-frame updates. Coordinates are viewport px. The same 340-odd dots fly between views; that is the signature transition.
- `Atlas.box()` is the rectangle not covered by chrome. `Atlas.state` = {view,year|null,playing,sel,hover,lines:Set}. `year===null` means all years.
- `Atlas.status(p,y)` -> unborn|alive|dead|unknown; `Atlas.shown(p)` line filter; `Atlas.select(id)`, `Atlas.go(view)`, `Atlas.setYear(y)`, `Atlas.tip(event, person|html)`, `Atlas.dots.at(id)`, `Atlas.COL[line]`, `Atlas.esc`, `Atlas.life(p)`.

## Data (`window.ATLAS`)
people[]: id,name,sex,line(kuhns|mobley|rohn|clark),gen(0=Sam & Madeline, positive=older, may be null),direct,living,parents[{id,ev}],children[],spouses[],src[],photos[{type:grave|photo..,file,thumb}], b/d {y,approx,iso,text}, events[{type:birth|marriage|residence|death|burial,y?,approx,text,place,src[]}], grave{cem,url,plot}, conflicts[], notes.
places{id:{name,lat,lon,prec:exact|town|township|county|state|region|country}}, cemeteries{id:{name,loc,url}} (ids are also in places), sources{id:{t,kind,cls,url,file}}.
`ev`: proven|likely|tree-claim|weak. `window.GEO` = {world: countries-50m topojson, us: counties-10m topojson (nation,states,counties)}.
