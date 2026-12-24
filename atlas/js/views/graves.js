/* Graves: a schematic plan of every burial ground, one stone per person. World units; d3.zoom maps them to the screen. */
(function(){
const A=Atlas,D=A.D,esc=A.esc,NONE='none',LIVE='living';
const CW=44,PHOTO=31,ROW=80,PAD=16,GAP=30,REG={w:92,h:12.5};
const ERA=[[1800,'before 1800'],[1850,'1800 to 1849'],[1900,'1850 to 1899'],[1950,'1900 to 1949'],[9999,'1950 on']];
const deathYear=p=>p.d?p.d.y:p.b?p.b.y+91:null; // as Atlas.status: no death date counts as alive to 90
const age=p=>p.b&&p.d?Math.max(0,p.d.y-p.b.y):null;
const height=a=>22+.38*Math.min(a??55,104);
const eraOf=p=>p.d?ERA.findIndex(e=>p.d.y<e[0]):5;
const photo=p=>p.photos.find(m=>m.type==='grave');
const plural=(n,a,b)=>`${n} ${n===1?a:b}`;
const by=f=>(a,b)=>f(a)-f(b);

/* ---- stones: origin at the centre of the foot, up is negative ---- */
const TOP=[9,8,13,7,5,5],FOOT=[3,3,3,7,7,3];
function stonePath(e,h){return[
  `M-14,0V${9-h}a3.2,3.2 0 0 1 6.4,0V${8-h}A7.6,8 0 0 1 7.6,${8-h}V${9-h}a3.2,3.2 0 0 1 6.4,0V0Z`,
  `M-13.5,0V${11-h}A13.5,11 0 0 1 13.5,${11-h}V0Z`,
  `M-13.5,0V${14-h}Q-12,${4-h} 0,${-h}Q12,${4-h} 13.5,${14-h}V0Z`,
  `M-17,0V-5H-14V${6-h}C-9,${6-h} -8,${-h} 0,${-h}S9,${6-h} 14,${6-h}V-5H17V0Z`,
  `M-18,0V-5H-15.5V${2-h}L-13.5,${-h}H13.5L15.5,${2-h}V-5H18V0Z`,
  `M-13.5,0V${-h}H13.5V0Z`][e]}
const ctx=document.createElement('canvas').getContext('2d');
const width=(s,font)=>{ctx.font='100px '+font;ctx.font=font.replace('$','100px');return ctx.measureText(s).width/100};
const SERIF='700 $ Caslon,Georgia,serif',COND='600 $ "Barlow Semi Condensed",Barlow,sans-serif';
function wrap(s,w,fs,font){const out=[];s.split(' ').forEach(t=>{const l=out.length-1;if(l>=0&&width(out[l]+' '+t,font)*fs<=w)out[l]+=' '+t;else out.push(t)});return width(out.reduce((a,b)=>width(a,font)>width(b,font)?a:b),font)*fs<=w?out:null}
function inscription(p,e,h){const room=h-TOP[e]-FOOT[e],yrs=A.life(p);
  for(let fs=4.8;fs>2;fs-=.2){const L=wrap(p.name,24.5,fs,SERIF);if(L&&(L.length+1)*fs*1.14<=room&&width(yrs,COND)*fs<=26)return{fs,L,yrs,y:-h+TOP[e]+(room-(L.length+1)*fs*1.14)/2+fs*.9}}
  return{fs:2,L:[p.name.split(' ').pop()],yrs,y:-h+TOP[e]+2}}

/* ---- family order: households (partners) side by side, then their children, by order of death ---- */
function households(list){const inn=new Set(list.map(p=>p.id)),dy=p=>deathYear(p)??9999,seen=new Set(),units=[];
  [...list].sort(by(dy)).forEach(p=>{if(seen.has(p.id))return;const u=[],q=[p.id];seen.add(p.id);while(q.length){const x=A.byId.get(q.shift());u.push(x);x.spouses.forEach(s=>inn.has(s)&&!seen.has(s)&&(seen.add(s),q.push(s)))}
    units.push(u)});
  const of=new Map(units.flatMap(u=>u.map(p=>[p.id,u]))),kids=u=>[...new Set(u.flatMap(p=>p.children).map(c=>of.get(c)).filter(Boolean))].sort(by(v=>d3.min(v,dy)));
  const done=new Set(),fams=[],walk=(u,f)=>{if(done.has(u))return;done.add(u);f.push(u);kids(u).forEach(v=>walk(v,f))};
  const rooted=u=>!u.some(p=>p.parents.some(q=>of.has(q.id)&&of.get(q.id)!==u));
  units.filter(rooted).concat(units).forEach(u=>{if(done.has(u))return;const f=[];walk(u,f);
    const host=fams.find(g=>g.some(v=>v.some(p=>f.some(w=>w.some(q=>p.parents.some(a=>a.id===q.id)||q.parents.some(a=>a.id===p.id))))));host?host.push(...f):fams.push(f)});
  return fams}
const cell=p=>CW+(photo(p)?PHOTO:0);
/* stones flow left to right in rows no wider than max */
function flow(fams,max){const at=new Map(),lines=[];let x=0,y=0,W=0;
  fams.forEach((f,i)=>{if(i&&x)x+=20;f.forEach(u=>{const w=d3.sum(u,cell);if(x&&x+w>max&&w<=max){x=0;y++}
    let x0=x;u.forEach(p=>{const c=cell(p);if(x&&x+c>max){lines.push([x0,x,y]);x=x0=0;y++}at.set(p.id,{x:x+CW/2,y:(y+1)*ROW-14});x+=c;W=Math.max(W,x)});lines.push([x0,x,y])})});
  return{at,lines,w:W,h:(y+1)*ROW}}

/* ---- packing: biggest first into the smallest sheet of the wanted proportions ---- */
function pack(items,aspect){const area=d3.sum(items,i=>(i.v[0].w+GAP)*(i.v[0].h+GAP));
  for(let H=Math.sqrt(area/aspect);;H*=1.03){const W=H*aspect,put=[];
    const ok=items.every(it=>{let best=null;const xs=[0,...put.map(r=>r.x+r.w+GAP)],ys=[0,...put.map(r=>r.y+r.h+GAP)];
      it.v.forEach(v=>xs.forEach(x=>{if(x+v.w>W)return;ys.forEach(y=>{if(y+v.h>H)return;const s=Math.max((x+v.w)/W,(y+v.h)/H)+.35*(x/W+y/H);if(best&&s>=best.s)return;
        if(put.every(r=>x+v.w+GAP<=r.x+.01||r.x+r.w+GAP<=x+.01||y+v.h+GAP<=r.y+.01||r.y+r.h+GAP<=y+.01))best={s,x,y,w:v.w,h:v.h,v}})}));
      if(best){put.push(best);it.r=best}return best});
    if(ok)return}}

let el,svg,world,zoom,T=d3.zoomIdentity,plots=[],spot=new Map(),stones,solo=null,focus=null,open=false,keyOpen=false,active=false,aspect0=0,timer=null,shade=[];
const tw=new Map(); // person id -> tween in world units

function buildPlots(){const g=d3.group(D.people.filter(p=>p.grave&&D.cemeteries[p.grave.cem]),p=>p.grave.cem);
  plots=[...g].map(([id,people])=>({id,people,name:D.cemeteries[id].name,loc:D.cemeteries[id].loc,url:D.cemeteries[id].url,fams:households(people)})).map(p=>({...p,people:p.fams.flat(2)})).sort((a,b)=>b.people.length-a.people.length||d3.ascending(a.name,b.name));
  const rest=D.people.filter(p=>!p.living&&!(p.grave&&D.cemeteries[p.grave.cem]));
  const ord=Object.keys(A.LINES);
  plots.push({id:NONE,name:'Grave not found',people:rest.sort((a,b)=>ord.indexOf(a.line)-ord.indexOf(b.line)||(a.b?.y??9999)-(b.b?.y??9999))},{id:LIVE,name:'Living',people:D.people.filter(p=>p.living)});
  plots=plots.filter(p=>p.people.length)}
const real=()=>plots.filter(p=>p.fams);

function layout(aspect,big,small){const cem=real(),many=cem.filter(p=>p.people.length>1),one=cem.filter(p=>p.people.length===1),items=[];
  many.forEach(p=>{const n=d3.sum(p.people,cell),v=[],seen=new Set();p.head=p.people.length>9?big:small;
    (p.people.length<5?[99]:[.6,.85,1.2,1.7,2.4,3.4]).forEach(a=>{const f=flow(p.fams,Math.max(Math.sqrt(n*ROW*a),d3.max(p.people,cell)));if(seen.has(f.w))return;seen.add(f.w);v.push({f,w:Math.max(f.w,140)+PAD*2,h:f.h+p.head+PAD/2})});
    items.push({p,v})});
  if(one.length){const w=d3.max(one,p=>cell(p.people[0]))+18,h=ROW+26+PAD/2;items.push({one,v:d3.range(1,one.length+1).map(c=>({c,w:c*(w+16)-16,h:small*.8+Math.ceil(one.length/c)*(h+16)-16,cw:w,ch:h})).filter(v=>one.length%v.c===0||one.length%v.c>=v.c*.5||v.c===1)})}
  const reg=plots.find(p=>p.id===NONE),liv=plots.find(p=>p.id===LIVE);
  if(reg){reg.head=Math.max(54,small*.9);items.push({p:reg,v:d3.range(2,8).map(c=>({c,rows:Math.ceil(reg.people.length/c),w:c*REG.w+PAD*2,h:Math.ceil(reg.people.length/c)*REG.h+reg.head+PAD}))})}
  if(liv){liv.head=Math.max(40,small*.7);items.push({p:liv,v:[8,12,17,24].map(c=>({c,w:Math.max(c*13,100)+PAD*2,h:Math.ceil(liv.people.length/c)*13+liv.head+PAD}))})}
  pack(items,aspect);spot=new Map();solo=null;
  items.forEach(({p,one,r})=>{const v=r.v;
    if(one){solo={x:r.x-8,y:r.y-6,w:r.w,h:r.h,people:one,solo:true,head:small*.8};one.forEach((q,i)=>{const f=flow(q.fams,1e4),row=Math.floor(i/v.c);Object.assign(q,{head:26,w:v.cw,h:v.ch,x:r.x+(i%v.c)*(v.cw+16),y:r.y+small*.8+row*(v.ch+16),f});seat(q)})}
    else{Object.assign(p,{x:r.x,y:r.y,w:r.w,h:r.h,f:v.f});if(v.f)seat(p);
      else p.people.forEach((q,i)=>spot.set(q.id,p.id===NONE?{plot:p,x:p.x+PAD+4+Math.floor(i/v.rows)*REG.w,y:p.y+p.head+(i%v.rows+.5)*REG.h}:{plot:p,x:p.x+PAD+6.5+i%v.c*13,y:p.y+p.head+6.5+Math.floor(i/v.c)*13}))}
    });
  plots.forEach(wait)}
function seat(p){p.ox=p.x+(p.w-p.f.w)/2;p.oy=p.y+p.head;p.f.at.forEach((s,id)=>spot.set(id,{plot:p,x:p.ox+s.x,y:p.oy+s.y}))}
/* where the living wait: evenly round the outside of the fence, from the gate */
function wait(p){const o=8,w=p.w+o*2,h=p.h+o*2,L=2*(w+h),n=p.people.length;[...p.people].sort(by(q=>q.b?.y??0)).forEach((q,i)=>{const step=Math.min(L/n,13);let d=(w/2+(i%2?1:-1)*Math.ceil(i/2)*step+L)%L;const s=spot.get(q.id);
  // d runs left to right along the foot, then up the right side, back over the top and down the left
  if(d<w)s.e=[d,h];else if((d-=w)<h)s.e=[w,h-d];else if((d-=h)<w)s.e=[w-d,0];else s.e=[0,d-w];s.e=[p.x-o+s.e[0],p.y-o+s.e[1]]})}

/* ---- year ---- */
const stands=(p,y=A.state.year)=>{if(y==null)return true;const d=deathYear(p);return d==null||y>=d};
function place(p){const s=spot.get(p.id),y=A.state.year;if(!s||!A.shown(p))return null;
  if(s.plot.id===LIVE)return y==null?{x:s.x,y:s.y,o:1,kind:1}:null;
  if(!stands(p))return p.b&&y>=p.b.y?{x:s.e[0],y:s.e[1],o:1,kind:1}:null;
  return s.plot.f?{x:s.x,y:s.y+6,o:1,kind:0}:{x:s.x,y:s.y,o:1,kind:2,hollow:true}}
const count=p=>p.people.filter(q=>A.shown(q)&&(p.id===LIVE?A.state.year==null:stands(q))).length;
const countText=p=>{const n=count(p),y=A.state.year;return p.id===LIVE?`${n}, details private`:p.id===NONE?plural(n,'person','people')+(y==null?'':` by ${y}`):n?plural(n,'burial','burials'):'No burials yet'};
function current(p){const t=tw.get(p.id),to=place(p);if(!t)return to;const k=Math.min(1,(performance.now()-t.at)/620),e=d3.easeCubicInOut(k),b=to||{...t.from,o:0},a=t.from;
  if(k>=1){tw.delete(p.id);return to}return{x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,o:a.o+(b.o-a.o)*e,kind:b.kind,hollow:b.hollow}}
function dot(p){const c=current(p);if(!c)return null;const k=T.k,x=T.applyX(c.x),y=T.applyY(c.y),r=c.kind===2?Math.min(5.5,Math.max(2,2.6*k)):c.kind===1?Math.min(6,Math.max(2.4,3*k)):Math.min(7.5,Math.max(2.6,2.4*k));
  if(shade.some(s=>x>s.l-r&&x<s.r+r&&y>s.t-r&&y<s.b+r))return null;return{x,y,r,o:c.o,hollow:c.hollow}}
function run(){if(timer)return;timer=d3.timer(()=>{A.dots.set(dot);if(!tw.size||!active){timer.stop();timer=null;links()}})}
let shownYear=null;
function setYear(animate){const y=A.state.year;
  if(animate&&!A.still){const now=performance.now(),next=y;D.people.forEach(p=>{A.state.year=shownYear;const from=current(p);A.state.year=next;const to=place(p);
      const last=tw.get(p.id);if(last&&last.key===(to?to.x+','+to.y:''))return;
      if(from||to){if(from&&to&&from.x===to.x&&from.y===to.y)return;tw.set(p.id,{from:from||{...to,o:0},at:now,key:to?to.x+','+to.y:''})}});
    run()}
  else{tw.clear();if(active)A.dots.set(dot)}
  shownYear=y;el.classList.toggle('jump',!animate||A.still);marks()}
function marks(){stones.classed('down',p=>!stands(p)).classed('ghost',p=>!A.shown(p)).classed('sel',p=>p.id===A.state.sel);
  world.selectAll('g.plot').classed('empty',p=>!count(p)).classed('focus',p=>p.id===focus);
  world.selectAll('.reg text').style('opacity',p=>!A.shown(p)||!place(p)||!stands(p)?.0:null);
  el.querySelectorAll('.idx [data-n]').forEach(e=>{const p=plots.find(q=>q.id===e.dataset.n);e.textContent=count(p)});
  labels(true);links()}

/* ---- drawing ---- */
function draw(){world.selectAll('*').remove();
  const X=extent();world.append('rect').attr('class','grid').attr('x',X[0]-6000).attr('y',X[1]-6000).attr('width',14400).attr('height',14400);
  const G=world.selectAll('g.plot').data(plots).join('g').attr('class',p=>'plot '+(p.f?'yard':p.id===NONE?'book':'live')).attr('transform',p=>`translate(${p.x},${p.y})`);
  const box=(c,o)=>G.filter(p=>p.f).append('rect').attr('class',c).attr('x',-o).attr('y',-o).attr('width',p=>p.w+2*o).attr('height',p=>p.h+2*o).attr('rx',o);
  box('sh2',14);box('sh1',7);
  G.append('rect').attr('class','ground').attr('width',p=>p.w).attr('height',p=>p.h);
  const yard=G.filter(p=>p.f);
  yard.append('rect').attr('class','rail').attr('x',3).attr('y',3).attr('width',p=>p.w-6).attr('height',p=>p.h-6);
  yard.append('path').attr('class','posts').attr('d',p=>[[0,0],[p.w,0],[0,p.h],[p.w,p.h]].map(([x,y])=>`M${x-2.5},${y-2.5}h5v5h-5z`).join(''));
  yard.append('path').attr('class','gate').attr('d',p=>`M${p.w/2-9},${p.h}h18`);
  yard.append('path').attr('class','turf').attr('d',p=>p.f.lines.map(([a,b,r])=>{const x=p.ox-p.x+a+3,y=p.head+(r+1)*ROW-14,e=p.ox-p.x+b-3;return`M${x},${y}H${e}`+d3.range(x+2,e-1,5).map(t=>`M${t},${y}l-1.6,2.6`).join('')}).join(''));
  G.append('rect').attr('class','grab').attr('width',p=>p.w).attr('height',p=>p.h).on('click',(e,p)=>go(p.id))
    .on('pointermove',(e,p)=>A.tip(e,`${esc(p.name)}<small>${esc(p.loc?p.loc+', ':'')}${countText(p)}</small>`)).on('pointerleave',()=>A.tip());
  const live=plots.find(p=>p.id===NONE);
  if(live){const R=world.append('g').attr('class','reg');
    R.append('path').attr('d',live.people.map(p=>{const s=spot.get(p.id);return`M${s.x-4},${s.y+REG.h/2}h${REG.w-6}`}).join(''));
    R.selectAll('text').data(live.people).join('text').attr('x',p=>spot.get(p.id).x+5.5).attr('y',p=>spot.get(p.id).y+1.8).attr('font-size',p=>Math.min(5,(REG.w-14)/width(p.name,COND))).classed('direct',p=>p.direct).text(p=>p.name).call(person)}
  stones=world.append('g').selectAll('g').data(real().flatMap(p=>p.people)).join('g').attr('class','stone').attr('data-id',p=>p.id).attr('transform',p=>`translate(${spot.get(p.id).x},${spot.get(p.id).y})`);
  stones.each(function(p){const e=eraOf(p),h=height(age(p)),d=stonePath(e,h),t=inscription(p,e,h),ph=photo(p),g=d3.select(this).append('g').attr('clip-path','url(#gr-clip)').append('g').attr('class','up');
    p.gr={fs:t.fs,h,el:this};
    if(e<5)g.append('path').attr('class','side').attr('d',d).attr('transform','translate(2.2,0)');
    const f=g.append('g').attr('class','face').call(person,p);f.append('path').attr('class','slab'+(e===5||age(p)==null?' unsure':'')).attr('d',d);
    f.append('path').attr('class','etch').attr('d',[0,1,2].map(i=>`M${-[6,7.5,4.5][i]},${t.y+i*4.4}h${2*[6,7.5,4.5][i]}`).join(''));
    const gn=p.name.split(' ').find(s=>s.replace(/\W/g,'').length>2&&!/^(Sgt|Lieut|Rev|Capt|Col|Pvt|Cpl|Maj)\b/.test(s))||p.name,gs=Math.min(8,25/width(gn,SERIF));p.gr.gs=gs;f.append('text').attr('class','given').attr('font-size',gs).attr('y',(TOP[e]-FOOT[e]-h)/2+gs*.35).text(gn);
    const x=f.append('text').attr('class','cut').attr('font-size',t.fs);t.L.forEach((s,i)=>x.append('tspan').attr('x',0).attr('y',t.y+i*t.fs*1.14).text(s));x.append('tspan').attr('class','yrs').attr('x',0).attr('y',t.y+t.L.length*t.fs*1.14+.4).text(t.yrs);
    if(ph){const q=g.append('g').attr('class','pic').attr('transform','translate(20,-37)').on('click',ev=>{ev.stopPropagation();large(p)}).on('pointermove',ev=>A.tip(ev,`${esc(p.name)}<small>Photo from the memorial. Click to enlarge.</small>`)).on('pointerleave',()=>A.tip());
      q.append('path').attr('class','legs').attr('d','M5,33V38M21,33V38');q.append('rect').attr('class','mat').attr('width',26).attr('height',33);
      p.gr.pic=q.node();p.gr.img=q.append('image').attr('x',1.2).attr('y',1.2).attr('width',23.6).attr('height',30.6).attr('preserveAspectRatio','xMidYMid slice').node();p.gr.src=ph.thumb;
      q.append('path').attr('class','icon').attr('d','M7,24l5,-8 4,5 2,-3 3,6z')}
  });
  world.append('g').attr('class','links');
  world.append('g').attr('class','names').selectAll('g').data(solo?[...plots,solo]:plots).join('g').attr('transform',p=>`translate(${p.x},${p.y})`);
  lk=null}
function person(s,fix){s.on('click',(e,p)=>{e.stopPropagation();A.select((fix||p).id)}).on('pointerenter',(e,p)=>A.hover((fix||p).id)).on('pointermove',(e,p)=>A.tip(e,fix||p)).on('pointerleave',()=>{A.hover(null);A.tip()})}
function large(p){const b=document.querySelector('#lightbox');b.innerHTML=`<img src="${esc(photo(p).file)}" alt="Photograph from the grave memorial of ${esc(p.name)}">`;b.hidden=false}

const short=s=>s.replace(/United Church of Christ/,'UCC').replace(/Evangelical /,'').replace(/^Saint /,'St ').replace(/ (Church |Catholic |Memorial )*(Cemetery( and Mausoleum)?|Memory Gardens)$/,'');
/* Plot titles keep a readable size: drawn only where they fit at 12px or more. */
let lk=null;
function labels(force){if(!force&&lk===T.k)return;lk=T.k;const k=T.k;
  world.select('.names').selectAll('g').each(function(p){const g=d3.select(this),w=p.w*k-11,H=(p.head-5)*k,big=!p.solo&&(p.people.length>9||!p.f),want=Math.min(24,Math.max(12.5,(big?21:12)*k)),sub=Math.max(12,Math.min(15,want*.74));
    let L=null,px,f;tries:for(const t of p.solo?[`${plural(p.people.length,'cemetery','cemeteries')} with one grave each`,plural(p.people.length,'single grave','single graves')]:[p.name,short(p.name)])for(f of big?[SERIF,COND]:[COND]){for(px=want;px>=12;px-=.5){L=wrap(t,w,px,f);if(L&&L.length*px*1.12<=H)break;L=null}if(L)break tries}
    g.selectAll('text').remove();if(!L||p.id===LIVE&&!count(p))return;let y=px*.95+4;const add=(s,c,size)=>{g.append('text').attr('class',c).attr('x',(big?8:6)/k).attr('y',(y)/k).attr('font-size',size/k).text(s);y+=size*1.18};
    L.forEach(s=>add(s,f===SERIF?'nm':'nm sm',px));if(p.solo)return;y+=1;const c=countText(p),both=(p.loc?p.loc+'. ':'')+c;
    const fits=[both,c].find(t=>width(t,COND)*sub<=w);if(fits&&y+2<=(p.f?H+5:H-3*k))add(fits,'ct',sub)})}
/* names, etching and photographs switch by size on screen; photographs load when first needed */
function detail(){const k=T.k,W=innerWidth,H=innerHeight;stones.each(p=>{const s=spot.get(p.id),x=T.applyX(s.x),y=T.applyY(s.y),g=p.gr,near=x>-80*k&&x<W+80*k&&y>-10*k&&y<H+80*k;
    g.el.classList.toggle('read',near&&g.fs*k>=12);g.el.classList.toggle('some',near&&g.fs*k<12&&g.gs*k>=12);g.el.classList.toggle('mid',k>.95);
    if(g.img&&near&&k*31>=36&&!g.img.hasAttribute('href')&&stands(p))frame(g);g.el.classList.toggle('photo',k*31>=36)});
  world.select('.reg').classed('read',k*5>=12)}

/* the frame takes the proportions of the photograph, so nothing is cropped */
function frame(g){g.img.setAttribute('href',g.src);const i=new Image();i.onload=()=>{const h=Math.min(33,2.4+23.6*i.height/i.width),q=d3.select(g.pic);q.select('.mat').attr('y',33-h).attr('height',h);d3.select(g.img).attr('y',34.2-h).attr('height',h-2.4)};i.src=g.src}

/* ---- kin of the selected person ---- */
function links(){const g=world.select('.links');g.selectAll('*').remove();stones.classed('kin',false);const p=A.byId.get(A.state.sel),a=p&&place(p);if(!a)return;
  const w=(m,f,o)=>m.sex==='F'?f:m.sex==='M'?o:null,kin=[...p.parents.map(q=>[q.id,m=>w(m,'Mother','Father')||'Parent']),...p.spouses.map(i=>[i,m=>w(m,'Wife','Husband')||'Partner']),...p.children.map(i=>[i,m=>w(m,'Daughter','Son')||'Child'])];
  const f=1/T.k;kin.forEach(([id,rel])=>{const m=A.byId.get(id),b=m.gr&&stands(m)&&place(m);if(!b)return;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,s=Math.min(d*.18,40)*(dx<0?1:-1);
    g.append('path').attr('d',`M${a.x},${a.y}Q${(a.x+b.x)/2-dy/d*s*0},${(a.y+b.y)/2+Math.abs(s)} ${b.x},${b.y}`);
    m.gr.el.classList.add('kin');g.append('text').datum({y:b.y-6-m.gr.h}).attr('x',b.x).text(rel(m))});
  kinText()}
function kinText(){world.selectAll('.links text').attr('font-size',13/T.k).attr('y',d=>d.y-5/T.k)}

/* ---- camera ---- */
function region(){const m=innerWidth<=820,b=A.box(),R=s=>{const e=document.querySelector(s);return e&&!e.hidden&&e.offsetWidth?e.getBoundingClientRect():null},ln=R('#lines'),idx=el.querySelector('.idx');
  const narrow=m||b.w<760;el.classList.toggle('narrow',narrow);el.classList.toggle('mob',m);el.classList.toggle('shut',narrow&&!open);el.classList.toggle('nokey',(narrow||b.r-292<800)&&!keyOpen);el.classList.toggle('keybtn',narrow||b.r-292<800);el.querySelector('[data-open]').setAttribute('aria-expanded',open);el.querySelector('[data-key]').setAttribute('aria-expanded',keyOpen);
  const covered=m&&A.state.sel;el.classList.toggle('covered',!!covered);
  el.style.setProperty('--r',innerWidth-b.r+'px');el.style.setProperty('--foot',innerHeight-(ln?ln.top:b.b)+10+'px');
  const r={l:b.l,t:b.t+16,r:b.r,b:b.b};el.style.setProperty('--z',ln.right+10+'px');
  if(m){r.r=innerWidth-8;r.b=covered?R('#panel').top-8:ln.top-8;r.t-=16;if(!covered)r.t+=44}
  else if(narrow){const top=R('#cartouche').bottom+8;el.style.setProperty('--bt',top+'px');r.l=ln.right+12;r.t=Math.max(r.t,top+40)}else{r.l=idx.getBoundingClientRect().right+18;if(el.classList.contains('keybtn'))r.t=112}
  el.style.setProperty('--l',r.l+(narrow&&!m?46:0)+'px');el.style.setProperty('--b',innerHeight-r.b+'px');
  const plate=el.querySelector('.plate');if(!plate.hidden&&!covered)r.b-=plate.offsetHeight+10;
  shade=[...el.querySelectorAll('.idx,.key,.plate,.bar button,.zoom')].filter(e=>e.offsetWidth&&getComputedStyle(e).display!=='none').map(e=>{const q=e.getBoundingClientRect();return{l:q.left,t:q.top,r:q.right,b:q.bottom}});
  r.w=r.r-r.l;r.h=r.b-r.t;return r}
function fit(x,y,w,h,max=7,min=0){const r=region(),k=Math.max(min,Math.min(r.w/w,r.h/h,max));return d3.zoomIdentity.translate(r.l+r.w/2-k*(x+w/2),r.t+r.h/2-k*(y+h/2)).scale(k)}
const extent=()=>{const x=d3.min(plots,p=>p.x),y=d3.min(plots,p=>p.y);return[x-12,y-12,d3.max(plots,p=>p.x+p.w)-x+24,d3.max(plots,p=>p.y+p.h)-y+24]};
function view(){const s=A.byId.get(A.state.sel);if(s){const c=place(s);if(c){const st=s.gr&&stands(s);return st?fit(c.x-60,c.y-80,150,110,4.4,2.4):fit(c.x-80,c.y-50,160,100,2.8,1.6)}}
  return focus?plotView(focus):fit(...extent())}
/* the register opens at a size where its names can be read, from the top left */
function plotView(id){const p=plots.find(q=>q.id===id);if(id!==NONE)return fit(p.x-10,p.y-10,p.w+20,p.h+20,p.people.length===1?3.6:5);
  const q=region();return fit(p.x-6,p.y-6,Math.min(q.w/2.5,p.w+12),Math.min(q.h/2.5,p.h+12),4,2.5)}
function fly(ms=900){const t=view();svg.interrupt();if(A.still||!ms)svg.call(zoom.transform,t);else svg.transition().duration(ms).call(zoom.transform,t)}
function moved(e){const old=T.k;T=e.transform;world.attr('transform',T);labels();detail();if(old!==T.k)kinText();if(active)A.dots.set(dot);A.tip()}
function go(id){focus=id;if(innerWidth<=820||el.classList.contains('narrow'))open=false;index();marks();if(A.state.sel&&spot.get(A.state.sel)?.plot.id!==id)return A.select(null);if(A.state.sel&&id)return camera(id);fly()}
function camera(id){const t=plotView(id);A.still?svg.call(zoom.transform,t):svg.transition().duration(900).call(zoom.transform,t)}

/* ---- furniture ---- */
function index(){const n=el.querySelector('.idx ol'),row=p=>`<li><button data-c="${p.id}" aria-expanded="${p.id===focus}"><b>${esc(p.name)}</b><i data-n="${p.id}">${count(p)}</i><span>${p.loc?esc(p.loc):p.id===NONE?'Leads for more research':'Details kept private'}</span></button>${p.id===focus?`<ul>${p.people.map(q=>`<li><button data-p="${q.id}">${esc(q.name)}<small>${A.life(q)}</small></button></li>`).join('')}</ul>`:''}</li>`;
  const keep=n.parentNode.scrollTop;n.innerHTML=[...plots.filter(p=>p.id===NONE),...real(),...plots.filter(p=>p.id===LIVE)].map(row).join('');n.parentNode.scrollTop=keep;
  const cur=n.querySelector('[aria-expanded=true]');if(cur){const a=cur.getBoundingClientRect(),b=n.parentNode.getBoundingClientRect();if(a.top<b.top||a.top>b.bottom-160)n.parentNode.scrollTop+=a.top-b.top}
  const p=plots.find(q=>q.id===focus),P=el.querySelector('.plate');P.hidden=!p;el.querySelector('.whole').setAttribute('aria-pressed',!p);
  if(p)P.innerHTML=`<div><b>${esc(p.name)}</b><span>${esc(p.loc||(p.id===NONE?'Buried somewhere we have not found':'Details kept private'))}</span></div>${p.f?`<button data-map>Show on map</button><a href="${esc(p.url)}" target="_blank" rel="noreferrer">Open on Find a Grave</a>`:''}<button data-all class="back">Whole plan</button>`}
function legend(){const s=(e,h,w=40)=>`<svg width="${w}" height="46" viewBox="${-w/2/.72} -62 ${w/.72} 64" aria-hidden="true"><path class="slab${e===5?' unsure':''}" d="${stonePath(e,h)}"/></svg>`;
  return`<div class="grp">${ERA.map((x,i)=>`<figure>${s(i,46)}<figcaption>${x[1]}</figcaption></figure>`).join('')}<figure>${s(5,46)}<figcaption>dates missing</figcaption></figure></div>
  <div class="grp tall">${[0,40,90].map(a=>`<figure>${s(4,height(a),30)}<figcaption>${a?'age '+a:'infant'}</figcaption></figure>`).join('')}</div>
  <p>Shape shows when they died. Height shows how long they lived. This is a schematic arrangement by family, not the real layout or the real stones.</p>`}
function mount(e){el=e;
  el.innerHTML=`<svg class="plan" role="img" aria-label="Plan of cemeteries. Use the cemetery list to reach each grave by keyboard."><defs><clipPath id="gr-clip"><rect x="-30" y="-90" width="90" height="90.6"/></clipPath>
    <pattern id="gr-grid" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120,0H0V120"/></pattern></defs><rect class="sea" width="100%" height="100%"/><g class="world"></g></svg>
  <div class="bar"><button data-open aria-expanded="false">Cemeteries</button><button data-key aria-expanded="false">Key</button></div>
  <section class="key" aria-label="Key to the stones">${legend()}</section>
  <nav class="idx" aria-label="Cemeteries"><button class="whole" data-all aria-pressed="true">Whole plan</button><div><ol></ol></div></nav>
  <div class="plate" hidden></div><div class="zoom"><button data-z="1.6" aria-label="Zoom in">+</button><button data-z=".625" aria-label="Zoom out">−</button></div>`;
  svg=d3.select(el).select('svg.plan');world=svg.select('.world');zoom=d3.zoom().scaleExtent([.15,14]).on('zoom',moved);svg.call(zoom).on('dblclick.zoom',null);
  el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.c)go(d.c===focus&&!A.state.sel?null:d.c);else if(d.p)A.select(d.p);else if('all'in d)go(null);else if('map'in d)A.go('map',focus);
    else if(d.z)svg.transition().duration(A.still?0:260).call(zoom.scaleBy,+d.z,(r=>[r.l+r.w/2,r.t+r.h/2])(region()));
    else if('open'in d||'key'in d){if('open'in d){open=!open;keyOpen=false}else{keyOpen=!keyOpen;open=false}region();A.dots.set(dot)}});
  buildPlots();index();arrange();
  document.fonts.ready.then(()=>{draw();marks();detail()})}
/* the sheet is packed for the space left when no person is open */
function arrange(){const r=region(),wide=r.w+(A.state.sel&&innerWidth>820?380:0),h=innerWidth<=820?innerHeight-290:innerHeight-250,a=wide/h;if(Math.abs(a-aspect0)<.12)return;aspect0=a;
  const best=(b,s)=>{const k=q=>{layout(q,b,s);const e=extent();return Math.min(wide/e[2],h/e[3])},tries=[.8,.9,1,1.1,1.2,1.35].map(m=>[k(a*m),a*m]).sort((x,y)=>y[0]-x[0]);return[k(tries[0][1]),tries[0][1]]};
  // plot headings are sized so that names can be read on the whole plan
  const[k]=best(60,56);if(k*56<36)best(Math.min(110,40/k),Math.min(110,37/k));draw()}

A.register({id:'graves',label:'Graves',note:'Every burial ground in the family, with one stone for each person.',mount,
  enter(){active=true;if(A.state.sel)focus=spot.get(A.state.sel)?.plot.id??focus;index();arrange();setYear(false);fly(0);A.dots.move(dot)},
  leave(){active=false;svg.interrupt();tw.clear();A.tip()},
  year(){setYear(true);detail()},
  select(id){setTimeout(region,420);if(id)focus=spot.get(id)?.plot.id??focus;index();marks();fly()},
  hover(id){stones.classed('hov',p=>p.id===id)},
  filter(){index();marks();A.dots.move(dot,{duration:400,stagger:0})},
  resize(){arrange();marks();fly(0)}})})();
