/* Lifelines: one line per documented life on a shared time axis. Canvas for lines, Atlas.dots for people. */
(function(){
const A=window.Atlas,{D,byId,state,COL,esc,still}=A,KEYS=Object.keys(A.LINES),SHORT={kuhns:'Kuhns',mobley:'Mobley',rohn:'Rohn',clark:'Clark'};
const INK='#15232b',INK2='#41535c',DEEP='#eef6f9',MAG='#b5136f',RULE='#a9c2cd';
const F=(s,w=600)=>`${w} ${s}px "Barlow Semi Condensed",Barlow,sans-serif`;
const SPANS=[['American Revolution','Revolution',1775,1783,0,'m'],['Civil War','Civil War',1861,1865,0,'m'],['First World War','WWI',1914,1918,0,'e'],['1918 influenza','1918 flu',1918,1919,1,'e'],['Great Depression','Depression',1929,1939,1,'s'],['Second World War','WWII',1939,1945,0,'s']];
const TRAIL=20,SOFT=4,HEAD=19,MAXP=21,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ORDERS={line:'Family line',birth:'Birth year',length:'Length of life'};

/* ---- what is known about each life ---- */
const drawn=D.people.filter(p=>p.b&&!p.living),drawnIds=new Set(drawn.map(p=>p.id)),K=new Map();
const NOW=new Date().getFullYear();
drawn.forEach(p=>{const kids=p.children.map(i=>byId.get(i)).filter(c=>c&&c.b&&c.parents.some(q=>q.id===p.id&&(q.ev==='proven'||q.ev==='likely'))).map(c=>c.b.y);
  const own=p.events.filter(e=>e.y&&e.type!=='death'&&e.type!=='burial').map(e=>e.y),b=p.b.y,d=p.d?Math.max(p.d.y,b):null;
  const last=d??Math.max(b,...own,...kids);
  K.set(p.id,{b,d,last,end:d??Math.min(last+TRAIL,NOW),marks:p.events.filter(e=>e.y&&(e.type==='marriage'||e.type==='residence'))})});
const gens=(()=>{const g=new Map();D.people.forEach(p=>p.gen!=null&&g.set(p.id,p.gen));
  for(let i=0;i<4;i++)D.people.forEach(p=>{if(g.has(p.id))return;for(const[ids,o]of[[p.spouses,0],[p.children,1],[p.parents.map(q=>q.id),-1]]){const h=ids.find(j=>g.has(j));if(h){g.set(p.id,g.get(h)+o);return}}});
  return p=>g.get(p.id)??(p.b?Math.round((1995-p.b.y)/29):0)})();
/* pedigree position: father's side before mother's, so couples sit together and siblings sit by their ancestor */
const PED=(()=>{const m=new Map();const up=(id,lo,hi)=>{const p=byId.get(id);if(!p||m.has(id))return;m.set(id,(lo+hi)/2);const mid=(lo+hi)/2,ps=p.parents.map(q=>byId.get(q.id)).filter(Boolean).sort((a,b)=>(a.sex==='F')-(b.sex==='F'));ps.forEach((q,i)=>i?up(q.id,mid,hi):up(q.id,lo,mid))};
  D.people.filter(p=>p.gen===0&&p.direct).forEach((p,i)=>up(p.id,i,i+1));
  for(let k=0;k<5;k++)D.people.forEach(p=>{if(m.has(p.id))return;const sib=p.parents.flatMap(q=>byId.get(q.id)?.children||[]).find(i=>m.has(i)&&byId.get(i).direct);const h=sib||p.spouses.find(i=>m.has(i))||p.parents.map(q=>q.id).find(i=>m.has(i))||p.children.find(i=>m.has(i));if(h)m.set(p.id,m.get(h)+(sib?1e-7:2e-7))});
  return p=>m.get(p.id)??9})();
const life=id=>K.get(id);
const age=p=>{const{b,d}=life(p.id);if(d==null)return null;const i=p.b.iso,j=p.d.iso;if(i&&j&&i.length===10&&j.length===10&&!p.b.approx&&!p.d.approx)return{n:d-b-(j.slice(5)<i.slice(5)?1:0),ex:true};return{n:d-b,ex:false}};
function tipHtml(p,mark){if(!drawnIds.has(p.id))return`${esc(p.name)}<small>${A.life(p)}</small>`;const L=life(p.id),a=age(p);
  const s=a?`${A.life(p)}, died at ${a.ex?'':'about '}${a.n}`:`Born ${p.b.approx?'c. ':''}${L.b}, no death date found${L.last>L.b?`<br>Last trace ${L.last}, at about ${L.last-L.b}`:''}`;
  return`${esc(p.name)}<small>${s}${mark?`<br>${mark.type==='marriage'?'Married':'Living at '+esc(D.places[mark.place]?.name||'a recorded address')+','} ${mark.approx?'c. ':''}${mark.y}`:''}</small>`}

/* ---- layouts: person -> unit position u, height h, header pixels above ---- */
const H=p=>p.direct?1.9:1;
function stack(list,groupsOf,pack){const pos=new Map(),groups=[];let u=0,hdr=0;
  groupsOf(list).forEach(g=>{if(!g.list.length)return;hdr+=HEAD;const u0=u,rows=[];
    g.list.forEach(p=>{const L=life(p.id);let row=null;
      if(pack)for(let i=rows.length-1;i>=Math.max(0,rows.length-(p.direct?5:16))&&!row;i--)if((!p.direct||rows[i].h>1)&&rows[i].s.every(([a,b])=>L.b>b+14||L.end<a-14))row=rows[i];
      if(!row)rows.push(row={h:H(p),s:[],ids:[]});row.s.push([L.b,L.end]);row.ids.push(p.id)});
    rows.forEach(r=>{r.ids.forEach(id=>pos.set(id,{u:u+r.h/2,h:r.h,hdr}));u+=r.h});u+=.8;
    groups.push({...g,hdr,u0,u1:u})});
  return{pos,groups,units:u,hdr}}
const byGen=(a,b)=>gens(b)-gens(a)||PED(a)-PED(b)||a.b.y-b.b.y;
const LAY={
  line:l=>stack(l,l=>KEYS.map(k=>({key:k,label:A.LINES[k],list:l.filter(p=>p.line===k).sort(byGen)})),true),
  birth:l=>stack(l,l=>[{label:'Everyone, earliest birth first',list:[...l].sort((a,b)=>a.b.y-b.b.y)}]),
  length:l=>stack(l,l=>[{label:'Longest life first',list:l.filter(p=>p.d).sort((a,b)=>age(b).n-age(a).n||a.b.y-b.b.y)},{label:'No death date found, so length unknown',list:l.filter(p=>!p.d).sort((a,b)=>a.b.y-b.b.y)}])};

/* ---- view state. V is the target window; C is what is on screen now ---- */
let el,cv,cx,W=0,HH=0,active=false,order='line',lay,V=null,fit=null,C=null,from=null,goal=null,t0=0,dur=0,raf=0,dirtyDots=false;
let cy=null,cyFrom=0,cyTo=0,cyT=0,cyDur=0,cursorO=0,edges=[],rel=new Set(),thT=0,thO=0,gut=new Map(),labels=new Map(),placed=[],drag=null,shape='';
const P=new Map(drawn.map(p=>[p.id,{u:0,h:1,hdr:0,a:0}]));
const mob=()=>innerWidth<=820;
function rect(){const b=A.box(),m=mob(),pan=document.querySelector('#panel'),sheet=m&&state.sel;
  const gw=m?30:58,l=m?b.l:b.l+192,rail=el.querySelector('.ll-rail').offsetHeight;
  let t=b.t+(m?(sheet?0:rail+4):0)+24,bot=(m?b.b-38:b.b)-34;if(sheet)bot=pan.getBoundingClientRect().top-8;
  return{l,t,r:b.r-gw,b:Math.max(bot,t+40),gw}}
function relayout(reset){const vis=drawn.filter(A.shown);lay=LAY[order](vis);const R=rect();
  const top=d3.max(drawn,p=>age(p)?.n||0),nf=order==='length'?{d0:0,d1:top+(mob()?30:17)}:{d0:Math.min(A.Y0,d3.min(drawn,p=>p.b.y)-4),d1:A.Y1+4};
  nf.pitch=Math.max((R.b-R.t-lay.hdr-4)/Math.max(lay.units,1),mob()&&state.sel?1.2:.5);nf.scroll=0;
  const zoomed=V&&fit&&!reset&&(V.d1-V.d0<(fit.d1-fit.d0)*.995||V.pitch>fit.pitch*1.01);fit=nf;V=zoomed?{...V,pitch:Math.max(V.pitch,nf.pitch)}:{...nf};
  Object.assign(V,R);gutter(R);clampV()}
function gutter(R){gut.clear();const vis=KEYS.filter(k=>state.lines.has(k)),n=vis.length,hh=(R.b-R.t)/n;
  vis.forEach((k,i)=>{const l=D.people.filter(p=>p.living&&p.line===k).sort((a,b)=>gens(b)-gens(a)||b.direct-a.direct||PED(a)-PED(b));let s=mob()?8:11;const w=R.gw-(mob()?6:14);
    while(s>3&&Math.ceil(l.length/Math.max(1,Math.floor(w/s)))*s>hh-10)s-=.5;const c=Math.max(1,Math.floor(w/s));
    l.forEach((p,j)=>gut.set(p.id,{dx:(mob()?6:12)+(j%c+.5)*s,y:R.t+i*hh+10+(Math.floor(j/c)+.5)*s,r:Math.min(s*.36,4)*(p.direct?1.15:.9)}))})}
const contentH=()=>lay.hdr+lay.units*V.pitch+4;
function clampV(){const full=fit.d1-fit.d0,min=order==='length'?12:14;let s=clamp(V.d1-V.d0,min,full),c=(V.d0+V.d1)/2;V.d0=clamp(c-s/2,fit.d0,fit.d1-s);V.d1=V.d0+s;V.pitch=clamp(V.pitch,fit.pitch,Math.max(MAXP,fit.pitch));V.scroll=clamp(V.scroll,0,Math.max(0,contentH()-(V.b-V.t)))}
const isZoomed=()=>V.d1-V.d0<(fit.d1-fit.d0)*.995||V.pitch>fit.pitch*1.01;
function alphaOf(p){return!A.shown(p)?0:state.sel&&rel.size>1&&!rel.has(p.id)?.13:1}
/* animate everything on screen to the current target */
function to(ms,{grow}={}){const g={...V,m:order==='length'?1:0,grow:1,g:1};
  if(!C)C={...g};from={...C,p:new Map([...P].map(([k,v])=>[k,{...v}]))};if(grow)from.grow=C.grow=0;
  const sig=order+lay.groups.map(x=>x.label).join(),moved=!!shape&&shape!==sig;shape=sig;if(moved)from.g=C.g=0;
  goal={...g,moved:moved||!!C.morph,p:new Map(drawn.map(p=>{const q=lay.pos.get(p.id)||from.p.get(p.id);return[p.id,{u:q.u,h:q.h,hdr:q.hdr,a:alphaOf(p)}]}))};
  t0=performance.now();dur=still?0:ms;dirtyDots=true;kick();if(!dur)frame()}
function kick(){if(!raf&&active)raf=requestAnimationFrame(frame)}
const X=(id,y)=>C.l+8+(y-C.m*life(id).b-C.d0)/(C.d1-C.d0)*(C.r-C.l-16),XT=y=>C.l+8+(y-C.d0)/(C.d1-C.d0)*(C.r-C.l-16),TX=x=>C.d0+(x-C.l-8)/(C.r-C.l-16)*(C.d1-C.d0);
const Y=id=>{const s=P.get(id);return C.t+s.hdr+s.u*C.pitch-C.scroll};

function frame(){raf=0;if(!active)return;const now=performance.now();let busy=false;
  if(goal){const k=dur?Math.min((now-t0)/dur,1):1,e=d3.easeCubicInOut(k);
    for(const f of['l','r','t','b','gw','d0','d1','pitch','scroll','m','grow','g'])C[f]=lerp(from[f],goal[f],e);
    C.morph=goal.moved&&k<1;P.forEach((s,id)=>{const a=from.p.get(id),b=goal.p.get(id);s.u=lerp(a.u,b.u,e);s.h=lerp(a.h,b.h,e);s.hdr=lerp(a.hdr,b.hdr,e);s.a=lerp(a.a,b.a,e)});
    dirtyDots=true;if(k<1)busy=true;else goal=from=null}
  if(cyT){const k=cyDur?Math.min((now-cyT)/cyDur,1):1;cy=lerp(cyFrom,cyTo,k);dirtyDots=true;if(k<1)busy=true;else cyT=0}
  const co=state.year==null?0:1;if(cursorO!==co){cursorO=still?co:cursorO+Math.sign(co-cursorO)*Math.min(.12,Math.abs(co-cursorO));busy=true}
  const th=state.sel?1:0;if(thO!==th){thO=still?th:thO+Math.sign(th-thO)*Math.min(.12,Math.abs(th-thO));busy=true;if(!thO&&!th)edges=[]}
  if(edges.length&&state.sel&&!still&&now-thT<edges.maxd*170+900)busy=true;
  if(dirtyDots){A.dots.set(dot);dirtyDots=false}
  if(draw(now))busy=true;if(busy)kick()}

/* ---- people: where each dot rides ---- */
const rad=p=>{const h=P.get(p.id).h*C.pitch;return p.direct?clamp(h*.62,3.2,6.5):clamp(h*.6,2.1,5)};
let hole=null;
function dot(p){const q=spot(p);return q&&hole&&q.x>hole.left-5&&q.x<hole.right+5&&q.y>hole.top-5&&q.y<hole.bottom+5?null:q}
function spot(p){if(!A.shown(p))return null;const dim=state.sel&&rel.size>1&&!rel.has(p.id);
  if(p.living){const g=gut.get(p.id);return g?{x:C.r+g.dx,y:g.y,r:g.r*(p.id===state.sel?1.3:1),o:dim?.15:state.year==null||state.sel?1:.4}:null}
  if(!drawnIds.has(p.id))return null;
  const L=life(p.id),s=P.get(p.id),y=Y(p.id);if(y<C.t+2||y>C.b-1)return null;let at,o=1,hollow=false,r=rad(p);
  if(state.year==null||cy==null)at=L.b;
  else{if(cy<L.b-.01)return null;
    if(L.d!=null){at=Math.min(cy,L.d);if(cy>=L.d+1)o=.32;else r*=Math.min(1,.5+(cy-L.b)*.5)}
    else if(cy<=L.last)at=cy;else{if(C.m>.5&&cy>L.end)return null;at=Math.min(cy,L.end);hollow=true;r*=.9;o=cy>L.b+90?.15:cy>L.end?.32:.8}}
  const x=X(p.id,at);if(x<C.l+1||x>C.r-1)return null;return{x,y,r,o:o*(dim?.16:1),hollow}}

/* ---- descent threads ---- */
function trace(id){edges=[];rel=new Set();edges.maxd=0;if(!id)return;rel.add(id);const has=i=>A.shown(byId.get(i))&&(drawnIds.has(i)||byId.get(i).living),seen=new Set();
  const walk=(cur,anchor,depth,dash,up)=>{const p=byId.get(cur),nx=up?p.parents.map(q=>q.id):p.children;nx.forEach(n=>{if(!byId.has(n))return;const key=anchor+'>'+n+up;if(seen.has(key))return;seen.add(key);rel.add(n);
    if(has(n)){if(anchor){edges.push({c:up?anchor:n,p:up?n:anchor,up,depth,dash});edges.maxd=Math.max(edges.maxd,depth)}walk(n,n,depth+1,false,up)}else walk(n,anchor,depth,true,up)})};
  const a=has(id)?id:null;walk(id,a,0,false,true);walk(id,a,0,false,false)}
function pts(e){const cd=drawnIds.has(e.c),pd=drawnIds.has(e.p),out=[],cub=(a,b,c,d)=>{for(let i=0;i<=20;i++){const t=i/20,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}};
  const gp=i=>{const g=gut.get(i);return[C.r+g.dx,g.y]};
  if(cd&&pd){const by=life(e.c).b,c=[X(e.c,by),Y(e.c)],L=life(e.p),px=X(e.p,clamp(by,L.b,L.end)),py=Y(e.p),dy=c[1]-py,R=Math.min(12,Math.abs(dy)/2)*Math.sign(dy);
    cub([px-Math.abs(R),py],[px-Math.abs(R)*.4,py],[px,py+R*.4],[px,py+R]);cub([px,py+R],[px,py+R+(dy-R)*.5],[c[0],c[1]-(dy-R)*.5],c)}
  else{const a=pd?[X(e.p,life(e.p).end),Y(e.p)]:gp(e.p),b=cd?[X(e.c,life(e.c).b),Y(e.c)]:gp(e.c),q=Math.max(14,Math.abs(b[0]-a[0])*.5);cub(a,[a[0]+(pd?q:-q),a[1]],[b[0]-q,b[1]],b)}
  return e.up?out.reverse():out}
function threads(now){if(!edges.length||!thO)return;cx.save();cx.strokeStyle=MAG;cx.lineCap='round';cx.lineJoin='round';
  edges.forEach(e=>{const t=still||!state.sel?1:d3.easeCubicOut(clamp((now-thT-e.depth*170)/520,0,1));if(!t)return;const q=pts(e);let len=0;const seg=q.map((p,i)=>i?len+=Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]):0),stop=len*t;
    cx.globalAlpha=thO*(e.depth?lerp(.9,.18,C.m):.9);cx.lineWidth=1.5;cx.setLineDash(e.dash||!drawnIds.has(e.c)?[4,4]:[]);cx.beginPath();cx.moveTo(...q[0]);for(let i=1;i<q.length;i++){if(seg[i]<=stop){cx.lineTo(...q[i]);continue}const f=(stop-seg[i-1])/(seg[i]-seg[i-1]||1);cx.lineTo(lerp(q[i-1][0],q[i][0],f),lerp(q[i-1][1],q[i][1],f));break}cx.stroke()});
  cx.restore()}

/* ---- canvas ---- */
function line(x0,x1,y){if(x1>x0){cx.beginPath();cx.moveTo(x0,y);cx.lineTo(x1,y);cx.stroke()}}
function drawLife(p){const s=P.get(p.id);if(s.a<.01)return;const y=Y(p.id);if(y<C.t-8||y>C.b+8)return;
  const L=life(p.id),hot=p.id===state.hover||p.id===state.sel,h=s.h*C.pitch,w=(p.direct?clamp(h*.34,1.7,3.6):clamp(h*.24,.8,1.7))+(hot?1.2:0),x=v=>X(p.id,v),g=C.grow;
  const soft=L.d!=null?Math.min(SOFT,(L.d-L.b)/3):SOFT,yr=v=>L.b+(v-L.b)*g;
  const bs=soft*(1-C.m),s0=p.b.approx?L.b+bs:L.b,s1=L.d==null?L.last:p.d.approx?L.d-soft:L.d;
  cx.strokeStyle=COL[p.line];cx.lineWidth=w;cx.globalAlpha=s.a*(p.direct||hot?1:.62);cx.setLineDash([]);line(x(s0),x(yr(s1)),y);
  cx.setLineDash([2.5,3]);if(p.b.approx)line(x(L.b-bs),x(s0),y);
  if(p.d&&p.d.approx&&g===1)line(x(s1),x(L.d+soft),y);
  if(L.d==null&&g===1){cx.setLineDash([]);if(!p.direct)cx.globalAlpha*=1-C.m*.45;let a=Math.max(x(L.last),p.b.approx&&L.last===L.b?x(s0):-1e9)+3,on=5,gap=2.5;const e=x(L.end);while(a<e){line(a,Math.min(a+on,e),y);a+=on+gap;on=Math.max(1.4,on*.8);gap*=1.28}}
  else if(L.d!=null&&!p.d.approx&&g===1){const k=clamp(h*.42,p.direct?2.4:1.4,5.5);cx.setLineDash([]);cx.lineWidth=p.direct?1.6:1;cx.beginPath();cx.moveTo(x(L.d),y-k);cx.lineTo(x(L.d),y+k);cx.stroke()}
  if(g===1&&h>1.6)L.marks.forEach(m=>{const mx=x(m.y),k=clamp(h*.36,2.4,5);cx.setLineDash([]);cx.globalAlpha=s.a;cx.strokeStyle=INK;cx.fillStyle=DEEP;cx.lineWidth=1.2;cx.beginPath();
    if(m.type==='marriage'){cx.moveTo(mx,y-k-1);cx.lineTo(mx+k+1,y);cx.lineTo(mx,y+k+1);cx.lineTo(mx-k-1,y);cx.closePath();cx.fill()}else{cx.moveTo(mx,y-k);cx.lineTo(mx,y+k)}cx.stroke()})}
const wid=new Map(),tw=(t,f)=>{const k=f+t;if(!wid.has(k)){cx.font=f;wid.set(k,cx.measureText(t).width)}return wid.get(k)};
/* names go where there is room: after the end, before the start, or set into the line like a depth contour */
function placeLabels(){placed=[];if(C.morph||C.grow<1)return;const boxes=[],m=mob();
  const heavy=drawn.filter(p=>P.get(p.id).a>.5&&p.direct).map(p=>{const L=life(p.id);return{id:p.id,x0:X(p.id,L.b),x1:X(p.id,L.end),y:Y(p.id)}});
  const dots=[];D.people.forEach(p=>{if(!drawnIds.has(p.id))return;const d=dot(p);if(d&&d.o>.25)dots.push({id:p.id,x:d.x,y:d.y,r:d.r-1})});
  const heads=lay.groups.map(g=>({x0:C.l,x1:C.l+8+tw(g.label,'700 14px Caslon,Georgia,serif')+90,y0:headY(g),y1:headY(g)+HEAD-2}));
  const pr=p=>(p.id===state.sel?1e4:0)+(p.id===state.hover?5e3:0)+(state.sel&&rel.has(p.id)?1e3:0)+(p.direct?400:0)+(labels.get(p.id)?.a>.5?60:0)+(P.get(p.id).h>1?20:0)-gens(p);
  drawn.filter(p=>{const s=P.get(p.id),y=Y(p.id);return s.a>.5&&y>C.t+5&&y<C.b-5&&(p.direct||s.h*C.pitch>=9.5||p.id===state.hover||p.id===state.sel||(state.sel&&rel.has(p.id)))}).sort((a,b)=>pr(b)-pr(a)).forEach(p=>{
    const L=life(p.id),y=Y(p.id),x0=X(p.id,L.b),x1=X(p.id,L.end),f=F(p.direct?13:12.5),force=p.id===state.sel||p.id===state.hover,yrs=P.get(p.id).h*C.pitch>=15;
    if(x1<C.l||x0>C.r)return;const full=yrs?p.name+'  '+A.life(p):p.name,w=tw(full,f),r=rad(p)+5,vs=Math.max(x0,C.l+6)+(x0>C.l?r:0);
    const c=[[Math.max(x1,x0)+r+1,'end'],[x0-r-w,'start']];if(P.get(p.id).h*C.pitch>=13&&Math.min(x1,C.r)-vs>w+30)c.push([vs+10,'in']);
    const fits=c.filter(([x])=>x>=C.l+3&&x+w<=C.r-3);let done=false;for(const last of force?[0,1]:[0]){if(done)break;for(const[x,k]of fits){const b={x0:x-2,x1:x+w+2,y0:y-6.5,y1:y+6.5};
      if(!last&&(boxes.some(o=>o.x0<b.x1&&o.x1>b.x0&&o.y0<b.y1&&o.y1>b.y0)||heads.some(o=>o.x0<b.x1&&o.x1>b.x0&&o.y0<b.y1&&o.y1>b.y0)||dots.some(o=>o.id!==p.id&&o.y+o.r>b.y0+1&&o.y-o.r<b.y1-1&&o.x+o.r>b.x0&&o.x-o.r<b.x1)||heavy.some(o=>o.id!==p.id&&o.y>b.y0+2&&o.y<b.y1-2&&o.x0<b.x1&&o.x1>b.x0)))continue;
      boxes.push(b);placed.push({p,x,y,f,full,k});done=true;break}}})}
const headY=g=>{const y=C.t+g.hdr-HEAD+g.u0*C.pitch-C.scroll,end=C.t+g.hdr+g.u1*C.pitch-C.scroll-HEAD;return Math.max(y,Math.min(C.t,end))};
function draw(now){let busy=false;cx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);cx.clearRect(0,0,W,HH);const cal=1-Math.min(1,C.m*2.5),m=mob(),{l,r,t,b}=C;
  cx.fillStyle=DEEP;cx.fillRect(l,t,r-l+C.gw,b-t);
  cx.save();cx.beginPath();cx.rect(l,t,r-l,b-t);cx.clip();
  if(cal>0){cx.globalAlpha=cal;cx.fillStyle='#cfe2ea';SPANS.forEach(s=>cx.fillRect(XT(s[2]),t,XT(s[3])-XT(s[2]),b-t))}
  const ax=C.m<.01||C.m>.99?1:Math.max(0,1-C.m*9,(C.m-.9)*9);const steps=[1,2,5,10,20,50,100],px=(r-l)/(C.d1-C.d0),st=steps.find(s=>s*px>=(m?38:46))||100,sub=st>=50?10:st===20?10:st===10?5:st===5?1:st===2?1:.5;
  const ticks=(q)=>d3.range(Math.ceil(C.d0/q)*q,C.d1+1e-6,q);
  cx.globalAlpha=ax;cx.lineWidth=1;ticks(st).forEach(v=>{const x=Math.round(XT(v))+.5;cx.strokeStyle='#c3d6de';cx.beginPath();cx.moveTo(x,t);cx.lineTo(x,b);cx.stroke()});
  lay.groups.forEach((g,i)=>{const y=Math.round(headY(g))+.5;if(i&&y>t+1){cx.globalAlpha=C.g;cx.strokeStyle=INK;cx.lineWidth=.8;cx.beginPath();cx.moveTo(l,y);cx.lineTo(r,y);cx.stroke()}});
  cx.lineCap='butt';drawn.forEach(p=>!p.direct&&drawLife(p));drawn.forEach(p=>p.direct&&drawLife(p));cx.setLineDash([]);cx.globalAlpha=1;
  cx.restore();
  cx.save();cx.beginPath();cx.rect(l,t,r-l+C.gw,b-t);cx.clip();threads(now);cx.restore();
  cx.save();cx.beginPath();cx.rect(l,t,r-l,b-t);cx.clip();
  if(cursorO&&cal>0&&cy!=null){cx.globalAlpha=cursorO*cal;cx.strokeStyle=MAG;cx.lineWidth=1.5;const x=XT(cy);cx.beginPath();cx.moveTo(x,t);cx.lineTo(x,b);cx.stroke()}
  /* names */
  placeLabels();const on=new Map(placed.map(q=>[q.p.id,q]));placed.forEach(q=>{const o=labels.get(q.p.id);labels.set(q.p.id,{...q,a:o?o.a:still?1:0})});
  cx.textBaseline='middle';cx.textAlign='left';cx.lineJoin='round';
  labels.forEach((q,id)=>{const want=on.has(id)?1:0;if(q.a!==want){q.a=still||id===state.hover?want:clamp(q.a+(want?.14:-.2),0,1);busy=true}if(!q.a){if(!want)labels.delete(id);return}if(!want){q.y=Y(id)}
    cx.font=q.f;cx.globalAlpha=q.a*P.get(id).a;cx.strokeStyle=DEEP;cx.lineWidth=3.5;cx.strokeText(q.full,q.x,q.y+.5);cx.fillStyle=id===state.sel?MAG:q.p.direct?INK:INK2;cx.fillText(q.full,q.x,q.y+.5)});
  /* group names stay at the top while their lives scroll past */
  lay.groups.forEach(g=>{const y=headY(g);if(y<t-HEAD||y>b)return;cx.globalAlpha=C.g;cx.font='700 14px Caslon,Georgia,serif';cx.strokeStyle=DEEP;cx.lineWidth=5;const n=g.list.length,w=tw(g.label,cx.font);cx.strokeText(g.label,l+7,y+11);cx.fillStyle=g.key?COL[g.key]:INK;cx.fillText(g.label,l+7,y+11);cx.font=F(12.5,500);cx.strokeText(n+' lives',l+15+w,y+11);cx.fillStyle=INK2;cx.fillText(n+' lives',l+15+w,y+11)});
  cx.restore();cx.globalAlpha=1;
  /* chart border: a graduated scale, dark and light by turns */
  cx.strokeStyle=INK;cx.lineWidth=1;cx.strokeRect(Math.round(l)-.5,Math.round(t)-5.5,Math.round(r-l+C.gw)+1,Math.round(b-t)+11);cx.strokeRect(Math.round(l)-.5,Math.round(t)-.5,Math.round(r-l+C.gw)+1,Math.round(b-t)+1);
  cx.fillStyle=INK;const lo=Math.floor(C.d0/sub),hi=Math.ceil(C.d1/sub);for(let i=lo;i<hi;i++)if(((i%2)+2)%2===0){const a=clamp(XT(i*sub),l,r),z=clamp(XT((i+1)*sub),l,r);cx.fillRect(a,Math.round(t)-5,z-a,4);cx.fillRect(a,Math.round(b)+1,z-a,4)}
  cx.strokeStyle=RULE;cx.beginPath();cx.moveTo(Math.round(r)+.5,t);cx.lineTo(Math.round(r)+.5,b);cx.stroke();
  cx.textBaseline='middle';cx.font=F(12.5);cx.textAlign='center';cx.fillStyle=INK2;const cxv=cursorO&&cal>.5&&cy!=null?XT(cy):-99;
  cx.globalAlpha=ax;ticks(st).forEach(v=>{const x=XT(v);if(x<l+(m?12:14)||x>r-14||Math.abs(x-cxv)<38)return;cx.fillText(v,x,t-14)});
  cx.globalAlpha=1;if(C.m>.5){cx.textAlign='left';cx.fillText('Age',l,t-14)}
  cx.textAlign='center';cx.fillText('Living',r+C.gw/2,t-14);
  if(cxv>=l-1&&cxv<=r+1){cx.globalAlpha=cursorO;cx.fillStyle=MAG;cx.beginPath();cx.moveTo(cxv-21,t-23);cx.lineTo(cxv+21,t-23);cx.lineTo(cxv+21,t-7);cx.lineTo(cxv+5,t-7);cx.lineTo(cxv,t-1);cx.lineTo(cxv-5,t-7);cx.lineTo(cxv-21,t-7);cx.fill();cx.fillStyle='#fff';cx.font=F(13.5,700);cx.fillText(Math.round(cy),cxv,t-14.5)}
  /* world events, named under the chart */
  if(cal>0&&!(m&&state.sel)){cx.globalAlpha=cal;cx.font=F(12.5,500);cx.fillStyle=INK2;const ends=[-1e9,-1e9];SPANS.forEach(s=>{const a=XT(s[2]),z=XT(s[3]);if(z<l||a>r)return;const wide=px>2.6,yr=s[3]-s[2]>1?` ${s[2]}–${String(s[3]).slice(2)}`:'',n=(wide?s[0]:s[1])+(px>7?yr:''),w=tw(n,cx.font);let x=s[5]==='e'&&z-a<w?z-w:s[5]==='s'&&z-a<w?a:(a+z)/2-w/2;x=clamp(x,l,r+C.gw-w);if(x<ends[s[4]]+8)return;ends[s[4]]=x+w;cx.textAlign='left';cx.fillText(n,x,b+14+s[4]*14)})}
  cx.globalAlpha=1;return busy}

/* ---- picking ---- */
function pick(x,y){if(!C||x<C.l||x>C.r||y<C.t||y>C.b)return null;let best=null,bd=1e9;drawn.forEach(p=>{if(!A.shown(p))return;const s=P.get(p.id),dy=Math.abs(Y(p.id)-y),lim=Math.max(5,s.h*C.pitch*.5);if(dy>lim)return;const L=life(p.id),q=labels.get(p.id),x0=Math.min(X(p.id,L.b),q&&q.a>.5?q.x:1e9)-6,x1=Math.max(X(p.id,L.end),q&&q.a>.5?q.x+tw(q.full,q.f):-1e9)+6;if(x<x0||x>x1)return;const d=dy+(s.a<.5?6:0)-(p.direct?.8:0);if(d<bd){bd=d;best=p}});return best}
const markAt=(p,x)=>drawnIds.has(p.id)?life(p.id).marks.find(m=>Math.abs(X(p.id,m.y)-x)<6):null;

/* ---- zoom and pan ---- */
function unitAt(py){const y=py-C.t+C.scroll;let g=lay.groups[0];lay.groups.forEach(q=>{if(q.hdr-HEAD+q.u0*C.pitch<=y)g=q});return g?{hdr:g.hdr,u:clamp((y-g.hdr)/C.pitch,g.u0,g.u1)}:{hdr:0,u:0}}
function zoom(f,px,py,ms=130){const R=C;px=clamp(px??(R.l+R.r)/2,R.l,R.r);py=clamp(py??(R.t+R.b)/2,R.t,R.b);const a=TX(px),k=(px-R.l-8)/(R.r-R.l-16),q=unitAt(py),off=py-(C.t+q.hdr+q.u*C.pitch-C.scroll);
  const s=clamp((V.d1-V.d0)/f,order==='length'?12:14,fit.d1-fit.d0);V.d0=a-k*s;V.d1=V.d0+s;V.pitch=clamp(V.pitch*Math.pow(f,1.45),fit.pitch,Math.max(MAXP,fit.pitch));V.scroll=q.hdr+q.u*V.pitch-(py+(-off)-V.t);clampV();to(ms);buttons()}
function pan(dx,dy,ms=0){const s=(V.d1-V.d0)/(V.r-V.l-16);V.d0-=dx*s;V.d1-=dx*s;V.scroll-=dy;clampV();to(ms)}
function reveal(id){if(!drawnIds.has(id)||!isZoomed()&&contentH()<=V.b-V.t+1)return;const q=lay.pos.get(id),L=life(id);if(!q)return;const y=q.hdr+q.u*V.pitch-V.scroll;if(y<30||y>V.b-V.t-20)V.scroll=q.hdr+q.u*V.pitch-(V.b-V.t)/2;
  const a=order==='length'?0:L.b,z=order==='length'?L.end-L.b:L.end;if(z<V.d0||a>V.d1){const s=V.d1-V.d0;V.d0=(a+z)/2-s/2;V.d1=V.d0+s}clampV()}

/* ---- pointer: works on the chart and through the dots, so a crowded cursor can still be dragged ---- */
const mine=e=>active&&(e.target===cv||(e.target.closest&&e.target.closest('#dots')));const fingers=new Map();let eat=false,pinch=0;
const near=(x,y)=>C.m<.5&&cy!=null&&state.year!=null&&Math.abs(x-XT(cy))<8&&y>C.t-26&&y<C.b,onAxis=(x,y)=>C.m<.5&&x>=C.l&&x<=C.r&&y>C.t-26&&y<C.t;
function scrub(x){const v=clamp(TX(x),Math.max(A.Y0,C.d0),Math.min(A.Y1,C.d1));const was=state.year;A.setYear(v);if(was!=null){cyT=0;cy=v;dirtyDots=true;kick()}}
function down(e){if(!mine(e)||e.button)return;eat=false;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){pinch=0;drag=null;return}
  const x=e.clientX,y=e.clientY,k=onAxis(x,y)?'year':near(x,y)?'year':'pan';drag={k,x,y,sx:x,sy:y,moved:false,canvas:e.target===cv,axis:onAxis(x,y)};if(drag.axis&&k==='year'){A.play(false);scrub(x)}}
function move(e){if(!active)return;if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===2){const[a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2,0);pinch=d;eat=true;return}
  const x=e.clientX,y=e.clientY;
  if(drag){if(!drag.moved&&Math.hypot(x-drag.sx,y-drag.sy)<4)return;if(!drag.moved){drag.moved=true;A.tip();if(drag.k==='year')A.play(false);document.body.style.userSelect='none'}
    cv.style.cursor=drag.k==='year'?'ew-resize':'grabbing';if(drag.k==='year')scrub(x);else pan(x-drag.x,y-drag.y);drag.x=x;drag.y=y;return}
  if(e.target===cv){cv.style.cursor=near(x,y)||onAxis(x,y)?'ew-resize':'';const p=pick(x,y);if(!cv.style.cursor)cv.style.cursor=p?'pointer':isZoomed()?'grab':'default';A.hover(p?p.id:null);p?A.tip(e,tipHtml(p,markAt(p,x))):A.tip()}
  else if(mine(e)&&state.hover)A.tip(e,tipHtml(byId.get(state.hover),markAt(byId.get(state.hover),x)))}
function up(e){fingers.delete(e.pointerId);if(!drag)return;const d=drag;drag=null;document.body.style.userSelect='';if(cv)cv.style.cursor='';if(d.moved||d.axis){eat=true;setTimeout(()=>eat=false,0);if(state.year!=null&&d.k==='year')tween(state.year,80);return}
  if(active&&d.canvas&&e.type==='pointerup'){const p=pick(e.clientX,e.clientY);A.select(p?p.id:null)}}
function tween(y,ms){cyFrom=cy;cyTo=y;cyT=performance.now();cyDur=still?0:ms;kick()}

/* ---- side rail ---- */
const undated=()=>D.people.filter(p=>A.shown(p)&&!drawnIds.has(p.id));
function buttons(){el.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===order));el.querySelector('[data-z="0"]').disabled=!isZoomed()}
function count(){const y=state.year,q=el.querySelector('.ll-count'),vis=drawn.filter(A.shown),u=undated();q.setAttribute('aria-live',state.playing?'off':'polite');
  const sure=y==null?vis:vis.filter(p=>{const L=life(p.id);return y>=L.b&&y<=L.last}),maybe=y==null?[]:vis.filter(p=>{const L=life(p.id);return L.d==null&&y>L.last&&y<=L.b+90});
  const old=y==null?null:d3.least(sure,p=>p.b.y),per=KEYS.filter(k=>state.lines.has(k)).map(k=>`<span><i style="background:${COL[k]}"></i>${SHORT[k]} <b>${sure.filter(p=>p.line===k).length}</b></span>`).join('');
  q.innerHTML=`<p class="n"><b>${sure.length}</b> ${y==null?`lives, ${d3.min(vis,p=>p.b.y)??''} to ${d3.max(vis,p=>life(p.id).d??life(p.id).last)??''}`:`known to be alive in ${y}`}</p><div class="per">${per}</div>${y==null?'':`<p class="may">${maybe.length?`${maybe.length} more may have been. No death date found.`:''}</p><p class="old">${old?`Oldest: <button data-p="${old.id}">${esc(old.name)}</button>, ${old.b.approx||!old.b.iso?'about ':''}${y-old.b.y}`:''}</p>`}`;
  const s=state.sel&&byId.get(state.sel),n=el.querySelector('.ll-note');n.textContent=s&&!s.living&&!drawnIds.has(s.id)?'No birth date found for this person, so there is no line to draw. Relatives are highlighted.':order==='length'&&y!=null?`Dots show each age in ${y}.`:'';n.hidden=!n.textContent;
  const b=el.querySelector('[data-list]');b.textContent=mob()?`Key, ${u.length} undated`:`${u.length} without a line`}
function list(open){const q=el.querySelector('.ll-list');q.hidden=!open;el.querySelector('[data-list]').setAttribute('aria-expanded',!!open);const done=()=>{hole=open?q.getBoundingClientRect():null;dirtyDots=true;kick()};if(!open){done();return}
  const u=undated().sort((a,b)=>a.name.localeCompare(b.name)),li=l=>`<ul>${l.map(p=>`<li><i style="background:${COL[p.line]}"></i><button data-p="${p.id}">${esc(p.name)}</button>${p.d?` <small>died ${p.d.approx?'c. ':''}${p.d.y}</small>`:''}</li>`).join('')}</ul>`,a=u.filter(p=>!p.living),z=u.filter(p=>p.living);
  q.innerHTML=`<button class="x" aria-label="Close list">×</button>${mob()?`<h3>Key</h3><div class="ll-key">${el.querySelector('details ul').outerHTML}</div>`:''}<h2>Without a line</h2>${a.length?`<h3>No birth date found (${a.length})</h3>${li(a)}`:''}${z.length?`<h3>Living, dates kept private (${z.length})</h3><p>Shown as dots in the column on the right.</p>${li(z)}`:''}`;done();q.querySelector('.x').focus()}
function setOrder(o){if(o===order)return;order=o;relayout(true);labels.clear();to(1100);buttons();count()}
function size(){W=innerWidth;HH=innerHeight;cv.width=W*devicePixelRatio;cv.height=HH*devicePixelRatio;const d=el.querySelector('details');if(mob())d.open=false;else d.open=innerHeight>=860}

const svg=(b)=>`<svg viewBox="0 0 34 12" aria-hidden="true">${b}</svg>`;
A.register({id:'lifelines',label:'Lifelines',note:'Every documented life, drawn from birth to death.',
  mount(e){el=e;el.innerHTML=`<canvas tabindex="0" role="application" aria-label="Chart of lives. Up and down arrows step through people, Enter opens one, left and right pan, plus and minus zoom, 0 resets."></canvas><p class="sr" aria-live="polite" id="ll-say"></p>
  <div class="ll-rail"><div class="ll-order" role="group" aria-label="Order lives by"><h2>Order by</h2>${Object.entries(ORDERS).map(([k,v])=>`<button data-o="${k}" aria-pressed="false">${v}</button>`).join('')}</div>
  <div class="ll-zoom" role="group" aria-label="Zoom"><button data-z="1.6" aria-label="Zoom in">+</button><button data-z=".625" aria-label="Zoom out">−</button><button data-z="0">Reset</button></div>
  <div class="ll-count"></div><p class="ll-note" hidden></p><button class="ll-un" data-list aria-expanded="false"></button>
  <details><summary>Key</summary><ul>
   <li>${svg('<path d="M1 6h31" stroke-width="3"/><path d="M32 2v8" stroke-width="1.5"/>')}Direct ancestor</li><li>${svg('<path d="M1 6h31" stroke-width="1.2"/><path d="M32 3v6"/>')}Other relative</li>
   <li>${svg('<path d="M1 6h12" stroke-width="2" stroke-dasharray="2.5 3"/><path d="M13 6h20" stroke-width="2"/>')}Approximate date</li><li>${svg('<path d="M1 6h13M17 6h5M25 6h3M32 6h1.5" stroke-width="2"/>')}No death date</li>
   <li>${svg('<path d="M1 6h32"/><path d="M17 1l5 5-5 5-5-5z" fill="#f8fbfc"/>')}Marriage</li><li>${svg('<path d="M1 6h32"/><path d="M17 1v10" stroke-width="1.6"/>')}Census or address</li></ul></details></div>
  <div class="ll-list" role="dialog" aria-label="People without a line" hidden></div>`;
    cv=el.querySelector('canvas');cx=cv.getContext('2d');
    el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.o)setOrder(b.dataset.o);else if(b.dataset.z){if(+b.dataset.z)zoom(+b.dataset.z,null,null,320);else{relayout(true);to(500);buttons()}}else if(b.dataset.p){list(false);A.select(b.dataset.p)}else if('list'in b.dataset)list(el.querySelector('.ll-list').hidden);else if(b.className==='x'){list(false);el.querySelector('[data-list]').focus()}});
    el.querySelector('.ll-list').addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();list(false);el.querySelector('[data-list]').focus()}});
    cv.addEventListener('wheel',ev=>{ev.preventDefault();const u=ev.deltaMode?18:1;if(ev.shiftKey||Math.abs(ev.deltaX)>Math.abs(ev.deltaY))pan(-(ev.deltaX||ev.deltaY)*u,0,0);else zoom(Math.exp(clamp(-ev.deltaY*u*(ev.ctrlKey?.01:.0022),-.6,.6)),ev.clientX,ev.clientY)},{passive:false});
    addEventListener('pointerdown',down,true);addEventListener('pointermove',move);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
    addEventListener('click',ev=>{if(eat&&active){eat=false;ev.stopPropagation();ev.preventDefault()}},true);
    cv.addEventListener('pointerleave',()=>{if(!drag){A.hover(null);A.tip()}});
    cv.addEventListener('blur',()=>A.hover(null));
    cv.addEventListener('keydown',ev=>{const k=ev.key;if(k==='ArrowDown'||k==='ArrowUp'){const l=drawn.filter(A.shown).sort((a,b)=>{const p=lay.pos.get(a.id),q=lay.pos.get(b.id);return p.u-q.u||a.b.y-b.b.y}),i=l.findIndex(p=>p.id===(state.hover||state.sel)),n=l[clamp(i+(k==='ArrowDown'?1:-1),0,l.length-1)];A.hover(n.id);reveal(n.id);to(160);const t=document.createElement('p');t.innerHTML=tipHtml(n).replace('<small>',', ').replace(/<br>/g,'. ');el.querySelector('#ll-say').textContent=t.textContent}
      else if(k==='Enter'&&state.hover){A.select(state.hover);A.hover(null)}else if(k==='ArrowLeft'||k==='ArrowRight')pan(k==='ArrowLeft'?80:-80,0,160);else if(k==='+'||k==='=')zoom(1.4,null,null,220);else if(k==='-')zoom(1/1.4,null,null,220);else if(k==='0'){relayout(true);to(400);buttons()}else return;ev.preventDefault()});
    document.fonts.ready.then(()=>{wid.clear();kick()})},
  enter(){active=true;size();cy=state.year;cyT=0;cursorO=cy==null?0:1;count();trace(state.sel);thT=performance.now()+500;thO=state.sel?1:0;relayout(true);goal=null;C=null;
    P.forEach((s,id)=>{const q=lay.pos.get(id);if(q)Object.assign(s,q);s.a=alphaOf(byId.get(id))});C={...V,m:order==='length'?1:0,grow:1,g:1};A.dots.move(dot);to(1100,{grow:true});buttons()},
  leave(){active=false;cancelAnimationFrame(raf);raf=0;drag=null;fingers.clear();list(false);document.body.style.userSelect=''},
  year(y){count();if(y==null){cy=null;cyT=0;A.dots.move(dot,{duration:650,stagger:150,bow:0});kick();return}
    if(cy==null){cy=y;A.dots.move(dot,{duration:650,stagger:150,bow:0});kick();return}
    tween(y,state.playing?135:Math.abs(y-cy)>15?380:90)},
  select(id){trace(id);if(id)thT=performance.now()+200;count();relayout();if(id)reveal(id);to(450);buttons()},
  hover(){kick()},filter(){trace(state.sel);relayout(true);labels.clear();to(700);count();buttons();if(!el.querySelector('.ll-list').hidden)list(true)},
  play(){if(active)count()},resize(){size();relayout();to(0)}});
})();
