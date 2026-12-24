/* Map view: a Mercator chart. Canvas draws land, water and graticule; SVG draws rings, links and names; people are Atlas.dots.
   Map units: the world is 1000 wide with its origin at 80W 40N, so screen px = transform.k * unit + transform.x|y. */
(function(){
const A=window.Atlas,{D,byId,state,esc,still}=A,W0=window.GEO.world,U0=window.GEO.us;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
const C=Object.fromEntries(['water','shoal','land','land-2','coast','ink','ink-2','ink-3','rule','paper','mag'].map(n=>[n,css(n)]));
const proj=d3.geoMercator().scale(1000/(2*Math.PI)).translate([0,0]).center([-80,40]).precision(0);
const RANK={exact:0,town:1,township:1,county:2,state:3,region:3,country:4},vague=pl=>RANK[pl.prec]>1;
const TRIP=1100,FADE=20,KM=40075/1000; // km per map unit at the equator
const HUBS=[['Lehigh Co., PA',[-75.95,40.38,-75.28,40.82]],['Hartsville, IN',[-86.15,39.05,-85.4,39.42]],['Chicago Heights, IL',[-88,41.38,-87.35,41.95]],['St. Louis, MO',[-90.62,38.5,-89.98,38.95]],['Caccamo, Sicily',[12.35,37.3,15.7,38.45]]];
const WATER=[['Atlantic Ocean',-44,41.5,26,1,9],['Mediterranean Sea',17.8,34.6,14,2,16],['Gulf of Mexico',-90,25.2,15,2,30],['Caribbean Sea',-75,15,15,2,24],['Pacific Ocean',-128,32,20,1,9],['Labrador Sea',-54,57,14,2,16],['Hudson Bay',-85.5,59.5,14,2,16],['North Sea',3.2,56.2,13,3,40],['Bay of Biscay',-5.2,45.4,13,5,40],['Baltic Sea',18.8,56.4,12,6,50],['Black Sea',34.5,43.3,13,3,40],['Adriatic Sea',15.6,42.8,12,12,90],['Tyrrhenian Sea',12.2,39.7,13,8,120],['Ionian Sea',18.4,37.6,13,8,80],['Strait of Sicily',11.9,36.9,12,30,200],
  ['Lake Michigan',-87,43.6,14,12,400],['Lake Superior',-87.4,47.6,14,10,120],['Lake Huron',-82.5,44.7,14,12,160],['Lake Erie',-81.1,42.25,13,16,240],['Lake Ontario',-77.8,43.6,13,16,240],['Georgian Bay',-80.8,45.3,12,30,240],['Chesapeake Bay',-76.2,37.9,12,45,400],['Delaware Bay',-75.15,39.07,12,60,500],['Long Island Sound',-72.9,41.1,12,60,500],['Gulf of Maine',-68.5,43,13,14,160],['Massachusetts Bay',-70.6,42.3,12,80,500]];
const AT={'United States of America':['United States',-94,46],Canada:['Canada',-78,51.5],France:['France',2.4,46.8],Norway:['Norway',9,61.2]};
/* The offline world file has no lakes. These are the Canadian shores of the Great Lakes, traced by hand; the US shores come from the county file. */
const LAKES=[{shore:[[-89.6,48],[-89.2,48.4],[-88.9,48.3],[-88.5,48.55],[-88.2,48.88],[-87.7,48.8],[-87.1,48.76],[-86.4,48.72],[-86,48.55],[-85.85,48.25],[-85.3,47.95],[-84.82,47.92],[-84.97,47.6],[-84.65,47.3],[-84.72,47],[-84.55,46.88],[-84.75,46.72],[-84.55,46.5]],back:[[-84.5,46.2],[-88,46],[-92.5,46.3],[-91,47.7]]},
 {shore:[[-84.2,46.45],[-83.9,46.3],[-83.55,46.25],[-82.9,46.18],[-82.3,46.18],[-81.7,46.08],[-81.2,45.97],[-80.8,45.92],[-80.6,45.72],[-80.25,45.35],[-79.98,45],[-79.75,44.82],[-79.98,44.85],[-80.02,44.5],[-80.3,44.52],[-80.65,44.72],[-80.95,44.6],[-80.98,44.85],[-81.2,45.08],[-81.65,45.26],[-81.38,44.9],[-81.38,44.5],[-81.64,44.18],[-81.72,43.75],[-81.72,43.35],[-82.02,43.18],[-82.42,43]],back:[[-82.9,43],[-84,44],[-84.8,45.8],[-84.6,46.3]]},
 {shore:[[-82.48,42.6],[-82.42,42.45],[-82.47,42.33],[-82.8,42.31]],back:[[-82.95,42.35],[-82.9,42.6]]},
 {shore:[[-83.12,42.08],[-82.9,41.98],[-82.6,42.03],[-82.51,41.91],[-82.45,42.07],[-81.9,42.26],[-81.3,42.65],[-80.8,42.66],[-80.45,42.58],[-80.05,42.55],[-80.35,42.72],[-79.9,42.85],[-79.4,42.86],[-78.92,42.9]],back:[[-78.7,42.6],[-80,41.9],[-82.5,41.2],[-83.6,41.6],[-83.35,42]]},
 {shore:[[-79.05,43.26],[-79.4,43.2],[-79.78,43.29],[-79.58,43.52],[-79.35,43.64],[-78.9,43.85],[-78.1,43.95],[-77.6,44.02],[-77.42,43.92],[-77.15,43.85],[-76.88,44.02],[-76.6,44.18],[-76.3,44.27]],back:[[-75.9,44.2],[-76,43.4],[-77,43.1],[-79,43.1]]}];
const MANITOULIN=[[-83.1,45.88],[-82.6,45.72],[-82,45.56],[-81.62,45.56],[-81.72,45.8],[-82,45.92],[-82.5,45.95],[-83.05,45.95]];
const ABBR=Object.fromEntries('Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,District of Columbia DC,Florida FL,Georgia GA,Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD,Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Rhode Island RI,South Carolina SC,South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,West Virginia WV,Wisconsin WI,Wyoming WY'.split(',').map(s=>[s.slice(0,-3),s.slice(-2)]));
const ex=o=>`${o} ${o===1?'person':'people'}`;

/* ---------- geometry ---------- */
let geo;
const thin=(pts,tol)=>{const o=[pts[0]];for(let i=1;i<pts.length-1;i++){const q=o[o.length-1];if(Math.hypot(pts[i][0]-q[0],pts[i][1]-q[1])>=tol)o.push(pts[i])}o.push(pts[pts.length-1]);return o};
/* world outlines that cross 180 degrees carry on past it instead of jumping back */
const unwrap=pts=>{let d=0;return pts.map((q,i)=>{if(i){const j=q[0]-pts[i-1][0];if(j>500)d-=1000;else if(j<-500)d+=1000}return d?[q[0]+d,q[1]]:q})};
const lines=(mls,tol)=>{const out=[];for(const l of mls){const t=tol?thin(l,tol):l;if(tol&&t.length<4&&Math.hypot(t[0][0]-t[t.length-1][0],t[0][1]-t[t.length-1][1])<tol)continue;
  for(let i=0;i<t.length-1;i+=60){const s=t.slice(i,i+61),p=new Path2D(),xs=s.map(q=>q[0]),ys=s.map(q=>q[1]);s.forEach((q,j)=>j?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));out.push({p,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)})}}return out};
const polys=(g,tol)=>{const p=new Path2D(),mp=g.type==='Polygon'?[g.coordinates]:g.coordinates;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,any=false;
  for(const poly of mp)for(const r of poly){const q=unwrap(r.map(c=>proj(c))),t=tol?thin(q,tol):q;if(t.length<4)continue;any=true;t.forEach((c,i)=>{i?p.lineTo(c[0],c[1]):p.moveTo(c[0],c[1]);x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1])});p.closePath()}return any&&{p,x0,x1,y0,y1}};
const flat=m=>m.coordinates.map(l=>unwrap(l.map(c=>proj(c))));
function build(){
  const isUS=o=>o.properties.name==='United States of America',wc=W0.objects.countries,all=wc.geometries.filter(g=>g.properties.name!=='Antarctica'),rest={type:'GeometryCollection',geometries:all.filter(g=>!isUS(g))};
  const feats=all.map(g=>topojson.feature(W0,g)),coastW=flat(topojson.mesh(W0,{type:'GeometryCollection',geometries:all},(a,b)=>a===b&&!isUS(a))),borderW=flat(topojson.mesh(W0,rest,(a,b)=>a!==b));
  /* split the US outline into sea coast and land border by distance to the border in the world file */
  const segs=flat(topojson.mesh(W0,wc,(a,b)=>a!==b&&(isUS(a)||isUS(b)))).flatMap(l=>l.slice(1).map((q,i)=>[l[i],q]));
  const near=p=>segs.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.abs(a[0]+t*dx-p[0])<.22&&Math.abs(a[1]+t*dy-p[1])<.22});
  const coastU=[],borderU=[];
  for(const l of flat(topojson.mesh(U0,U0.objects.nation))){let run=[l[0]],k=near(l[0]);for(let i=1;i<l.length;i++){const n=near(l[i]);run.push(l[i]);if(n!==k||i===l.length-1){(k?borderU:coastU).push(run);run=[l[i]];k=n}}}
  const nation=topojson.feature(U0,U0.objects.nation),nat=nation.features?nation.features[0].geometry:nation.geometry;
  const states=topojson.feature(U0,U0.objects.states).features,stl=flat(topojson.mesh(U0,U0.objects.states,(a,b)=>a!==b));
  const lod=(l,t)=>t.map(x=>lines(l,x)),T=[.14,.03,0],rest3=feats.filter(f=>!isUS(f));
  const curve=(pts,close)=>{const p=new Path2D();d3.line().curve(d3.curveCatmullRom)
    .context(p)(pts.map(c=>proj(c)));if(close)close.forEach(c=>p.lineTo(...proj(c)));return p};
  geo={feats,states,world:[.14,0,0].map(t=>rest3.map(f=>polys(f.geometry,t)).filter(Boolean)),us:T.map(t=>polys(nat,t)),coastW:lod(coastW,[.14,0]),coastU:lod(coastU,T),borderW:lod(borderW,[.14,0]),borderU:lod(borderU,T),states3:lod(stl,T),
    lakes:LAKES.map(l=>({fill:curve(l.shore,l.back),shore:curve(l.shore)})),isle:curve([...MANITOULIN,MANITOULIN[0]])};
}
/* counties are only built the first time someone zooms in far enough to see them */
let cty;const counties=()=>cty||(cty={l:lines(flat(topojson.mesh(U0,U0.objects.counties,(a,b)=>a!==b&&(a.id+'').slice(0,2)===(b.id+'').slice(0,2)))),names:topojson.feature(U0,U0.objects.counties).features.map(f=>nameAt(f,f.properties.name))});
const gp=d3.geoPath(proj);
function nameAt(f,t,at){let g=f.geometry;if(g.type==='MultiPolygon'){const b=g.coordinates.map(c=>({type:'Polygon',coordinates:c}));g=b[d3.maxIndex(b,x=>gp.area(x))]}const b=gp.bounds(g),c=at?proj(at):gp.centroid(g);return{t,x:c[0],y:c[1],w:b[1][0]-b[0][0],h:b[1][1]-b[0][1]}}

/* ---------- places, people, links ---------- */
const P=new Map(),S=new Map();let LEGS=[];
function prepare(){
  const inside=(fs,c)=>fs.find(f=>{const b=f.bb||(f.bb=d3.geoBounds(f));return c[1]>=b[0][1]&&c[1]<=b[1][1]&&(b[0][0]>b[1][0]||c[0]>=b[0][0]&&c[0]<=b[1][0])&&d3.geoContains(f,c)});
  const cf=topojson.feature(U0,U0.objects.counties).features;
  for(const[id,v]of Object.entries(D.places)){const c=[v.lon,v.lat],s=inside(geo.states,c),cn=s?null:inside(geo.feats,c),co=s&&RANK[v.prec]<3?inside(cf.filter(f=>(f.id+'').startsWith(s.id)),c):null;
    const own=v.prec==='county'?co:v.prec==='state'?s:v.prec==='country'?cn:null,[x,y]=proj(c);
    const km=own?Math.sqrt(d3.geoArea(own)*6371*6371/Math.PI):{county:25,state:200,region:130,country:330}[v.prec]||0;
    const city=co&&/^(29510|24510|51[5-8]\d\d)$/.test(co.id);
    P.set(id,{id,...v,x,y,ll:c,vague:vague(v),ring:km/KM/Math.cos(v.lat*Math.PI/180),cem:!!D.cemeteries[id],st:s?s.properties.name:null,area:s?s.properties.name:cn?cn.properties.name:v.name,co:co?co.properties.name+(city?'':s.properties.name==='Louisiana'?' Parish':' Co.')+', '+ABBR[s.properties.name]:null})}
  const holds=(a,b)=>a.prec==='state'&&a.st===b.st||a.prec==='county'&&a.co===b.co||a.prec==='country'&&a.area===b.area; // a may simply contain b, so no move is shown
  for(const p of D.people){const ev=p.events.filter(e=>P.has(e.place)),own=ev.filter(e=>e.type!=='burial'),home=own.filter(e=>e.type!=='immigration'),use=home.length?home:own.length?own:ev; // a landing port is not a home
    let best=null;use.forEach(e=>{if(!best||RANK[P.get(e.place).prec]<=RANK[P.get(best.place).prec])best=e});
    const last=d3.max(ev,e=>e.y),end=p.d?p.d.y:p.b?p.b.y+90:last;
    S.set(p.id,{p,use,best,end,pl:null,to:0,o:0,ox:0,oy:0,tx:0,ty:0,r:4,tr:4,fl:null,slot:-1});
    for(let i=1;i<own.length;i++){const a=P.get(own[i-1].place),b=P.get(own[i].place);if(a!==b&&!holds(a,b)&&!holds(b,a))LEGS.push({p,a,b,y:own[i].y??null,t0:0,on:false})}}
}
let graves=false,links=true;
/* where a person stands now: {place, opacity} or null */
function seat(s){const p=s.p,y=state.year;if(p.living||!A.shown(p))return null;
  if(graves)return p.grave&&P.has(p.grave.cem)&&(y==null||p.d&&p.d.y<=y)?{pl:p.grave.cem,o:1}:null;
  if(y==null)return s.best&&{pl:s.best.place,o:1};
  if(p.b&&y<p.b.y)return null;
  let e=null;for(const v of s.use)if(v.y!=null&&v.y<=y)e=v;if(!e)return null;
  const gone=y-s.end,o=gone<=0?1:Math.max(p.id===state.sel?.4:0,.62*(1-gone/FADE));return o>.02?{pl:e.place,o}:null}
function seatAll(anim){const now=performance.now();
  S.forEach(s=>{const w=seat(s);if(!w){s.to=0;s.fl=null;s.slot=-1;s.gone=true;return}
    if(anim&&!still&&!s.gone&&s.pl&&s.pl!==w.pl&&s.o>.05)s.fl={i:d3.geoInterpolate(P.get(s.pl).ll,P.get(w.pl).ll),t0:now};else if(s.pl!==w.pl)s.fl=null;
    s.fresh=s.gone||!s.pl;s.gone=false;s.pl=w.pl;s.to=w.o});
  LEGS.forEach(l=>{const on=A.shown(l.p)&&(state.year==null||l.y!=null&&l.y<=state.year);if(on&&!l.on)l.t0=anim&&state.year!=null&&!still?now:0;l.on=on});
  grouped=null;count()}

/* ---------- grouping: places whose clusters would touch are drawn as one until you zoom in ---------- */
let tf=d3.zoomIdentity,W=0,H=0,grouped=null,groups=[];
const pr=k=>d3.scaleLog([4,40,400,3000],[3.5,4.6,6,7]).clamp(true)(k),gap=k=>(2*pr(k)+1.4)/1.62*d3.scaleLog([30,3000],[1,1.35]).clamp(true)(k);
const spot=(i,c)=>{const a=i*2.399963+Math.PI/2,r=graves?Math.sqrt(230+c*c*(i+.3)):c*Math.sqrt(i+.5);return[Math.cos(a)*r,Math.sin(a)*r]};
const LN=Object.keys(A.LINES);
/* large clusters are packed tighter when zoomed out, so they never hide the coast */
const tight=(n,k)=>Math.max(.7,Math.min(1,30*Math.sqrt(k/4)/(gap(k)*Math.sqrt(n))));
function group(){const k=tf.k;if(grouped===k)return;grouped=k;const c0=gap(k),r0=pr(k),m=new Map();
  S.forEach(s=>{if(!s.gone){let g=m.get(s.pl);if(!g){const p=P.get(s.pl);m.set(s.pl,g={x:p.x*k,y:p.y*k,ps:[p],m:[]})}g.m.push(s)}});
  const size=n=>{const f=tight(n,k),c=c0*f;return(graves?Math.sqrt(230+c*c*n):n===1?0:c*Math.sqrt(n))+r0*f};
  let gs=[...m.values()].sort((a,b)=>b.m.length-a.m.length);gs.forEach(g=>g.R=size(g.m.length));
  for(let go=true;go;){go=false;const o=[];for(const g of gs){const h=o.find(h=>Math.hypot(h.x-g.x,h.y-g.y)<h.R+g.R+5);if(!h){o.push(g);continue}
      const n=h.m.length,q=g.m.length;h.x=(h.x*n+g.x*q)/(n+q);h.y=(h.y*n+g.y*q)/(n+q);h.m=h.m.concat(g.m);h.ps=h.ps.concat(g.ps);h.R=size(n+q);go=true}gs=o}
  groups=gs;at.clear();
  for(const g of gs){const n=g.m.length,f=tight(n,k),c=c0*f;g.ps.forEach(p=>at.set(p.id,g));
    if(state.year==null)g.m.sort((a,b)=>LN.indexOf(a.p.line)-LN.indexOf(b.p.line)||b.p.direct-a.p.direct||(a.p.id<b.p.id?-1:1)).forEach((s,i)=>s.slot=i);
    else{const used=new Set();g.m.forEach(s=>{if(s.slot>=n||s.slot<0||used.has(s.slot))s.slot=-1;else used.add(s.slot)});let i=0;g.m.forEach(s=>{if(s.slot<0){while(used.has(i))i++;s.slot=i;used.add(i)}})}
    let mx=0,my=0;const sp=g.m.map(s=>spot(s.slot,c));if(!graves){mx=d3.mean(sp,q=>q[0]);my=d3.mean(sp,q=>q[1])}
    g.m.forEach((s,i)=>{const p=P.get(s.pl);s.tx=g.x+sp[i][0]-mx-p.x*k;s.ty=g.y+sp[i][1]-my-p.y*k;s.tr=r0*f;if(s.fresh||still){s.ox=s.tx;s.oy=s.ty;s.r=s.tr;s.fresh=false}});
    g.name=title(g)}}
const at=new Map();
const alone=p=>p.vague?p.cem?p.name+', spot not known':'Somewhere in '+p.name:p.name;
function title(g){const ps=g.ps;if(ps.length===1)return alone(ps[0]);
  if(ps[0].co&&ps.every(p=>p.co===ps[0].co)){if(tf.k<130)return ps[0].co;const bare=p=>p.vague||p.cem?p.name:p.name.replace(/, [^,]+$/,'');return ps.length===2?`${bare(ps[0])} and ${bare(ps[1])}`:`${bare(ps[0])} and ${ps.length-1} other ${ps.every(p=>p.cem)?'cemeteries':'places'}`}
  const n=d3.rollups(g.m,v=>v.length,s=>P.get(s.pl).area).sort((a,b)=>b[1]-a[1]).map(d=>d[0]);
  return n.length===1?n[0]:n.length===2?n.join(' and '):`${n[0]} and ${n.length-1} other areas`}

/* ---------- drawing ---------- */
let cv,cx,svg,L={},el,surf,zoom,chrome=[],timer=null,last=0,dirty=true,mount=false;
const wide=()=>innerWidth>820,pane=()=>state.sel&&wide()?380:0;
/* the part of the chart that no furniture covers */
function area(){const b=A.box(),m=!wide(),l=m?14:288,t=m?152:108,r=innerWidth-pane()-(m?14:64),bt=m?(state.sel?innerHeight*.38-90:innerHeight-190):innerHeight-110;return{l,t,r,b:Math.max(bt,t+60),w:Math.max(r-l,80),h:Math.max(bt-t,60)}}
function draw(){const k=tf.k,dpr=Math.min(devicePixelRatio||1,2),x0=-tf.x/k,y0=-tf.y/k,x1=x0+W/k,y1=y0+H/k,pad=30/k,q=k<14?0:k<70?1:2,q2=Math.min(q,1);
  const vis=o=>o.x1>x0-pad&&o.x0<x1+pad&&o.y1>y0-pad&&o.y0<y1+pad,px=n=>n/k;
  const stroke=(ls,c,w,dash)=>{cx.strokeStyle=c;cx.lineWidth=px(w);cx.setLineDash(dash?dash.map(px):[]);for(const o of ls)if(vis(o))cx.stroke(o.p)};
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle=C.water;cx.fillRect(0,0,W,H);
  cx.setTransform(dpr*k,0,0,dpr*k,dpr*tf.x,dpr*tf.y);cx.lineJoin=cx.lineCap='round';
  const band=d3.scaleLog([3,40,600],[10,26,44]).clamp(true)(k),cW=geo.coastW[q2],cU=geo.coastU[q],shoal=ls=>{stroke(ls,'#a5c8d6',band+1.6);stroke(ls,'#cfe4ec',band);stroke(ls,'#a5c8d6',band*.5+1.2);stroke(ls,C.shoal,band*.5)};
  shoal(cW.concat(cU));
  cx.fillStyle=C.land;for(const o of geo.world[q])if(vis(o))cx.fill(o.p);
  if(vis({x0:-40,x1:15,y0:-40,y1:0})){cx.fillStyle=C.water;for(const l of geo.lakes)cx.fill(l.fill);
    cx.save();const clip=new Path2D();geo.lakes.forEach(l=>clip.addPath(l.fill));cx.clip(clip);const all={x0:-1e4,x1:1e4,y0:-1e4,y1:1e4},near=geo.coastU[q].filter(o=>o.y1>-36&&o.y0<-2&&o.x1>-38&&o.x0<14);
    shoal(near.concat(geo.lakes.map(l=>({p:l.shore,...all})),{p:geo.isle,...all}));cx.restore();
    cx.strokeStyle=C.coast;cx.lineWidth=px(.9);cx.fillStyle=C.land;cx.fill(geo.isle);cx.stroke(geo.isle);for(const l of geo.lakes)cx.stroke(l.shore)}
  stroke(geo.borderU[q],C.land,Math.max(1.5,.3*k));
  cx.fillStyle=C.land;cx.fill(geo.us[q].p,'evenodd');
  if(k>110)stroke(counties().l,'#c4ae76',k>300?1:.7);
  if(k>5){stroke(geo.states3[q],C['land-2'],k>9?6:3);stroke(geo.states3[q],'#95855a',k>9?1:.7,k>9?[7,3,1.5,3]:null)}
  for(const b of[geo.borderW[q2],geo.borderU[q]]){if(k<9)stroke(b,'#a8976a',.9);else{stroke(b,C['land-2'],6);stroke(b,'#7d7150',1,[8,3])}}
  stroke(cW,C.coast,k<9?.75:1.1);stroke(cU,C.coast,k<9?.75:1.1);
  cx.setTransform(dpr,0,0,dpr,0,0);cx.setLineDash([]);rose(k);frame(k)}
function rose(k){if(k>13)return;const[x,y]=proj([-36,27]),X=tf.x+x*k,Y=tf.y+y*k,R=17*k;if(X<-R||X>W+R||Y>H+R)return;
  cx.save();cx.translate(X,Y);cx.strokeStyle=cx.fillStyle='#86abba';cx.lineWidth=.8;for(const r of[1,.9,.62])cx.stroke(new Path2D(`M${R*r},0A${R*r},${R*r} 0 1 1 ${-R*r},0A${R*r},${R*r} 0 1 1 ${R*r},0`));
  for(let i=0;i<72;i++){const a=i*Math.PI/36,r=i%2?.95:.9;cx.beginPath();cx.moveTo(Math.sin(a)*R,-Math.cos(a)*R);cx.lineTo(Math.sin(a)*R*r,-Math.cos(a)*R*r);cx.stroke()}
  for(const[off,len,w]of[[Math.PI/4,.58,.1],[0,.86,.13]])for(let i=0;i<4;i++){cx.save();cx.rotate(off+i*Math.PI/2);for(const d of[1,-1]){cx.beginPath();cx.moveTo(0,0);cx.lineTo(d*w*R,-w*R);cx.lineTo(0,-len*R);cx.closePath();cx.fillStyle=d>0?'#86abba':C.water;cx.fill();cx.stroke()}cx.restore()}
  cx.fillStyle='#4f7787';cx.font=`italic 13px ${css('serif')}`;cx.textAlign='center';cx.fillText('N',0,-R-6);cx.restore()}
const STEPS=[30,20,10,5,2,1,.5,.25,1/6,1/12,1/30,1/60],dms=(v,s)=>{const a=Math.abs(v)+1e-6,d=Math.floor(a),m=Math.floor((a-d)*60+.01);return`${d}°${m?String(m).padStart(2,'0')+"'":''}${Math.abs(v)<1e-6?'':s[v<0?1:0]}`};
let degs=[];
function frame(k){degs=[];const R=W-pane(),B=H-80,u=1000/360,step=STEPS.find((s,i)=>s*u*k<170||i===STEPS.length-1),lon=x=>(x-tf.x)/k/u-80,X=l=>tf.x+(l+80)*u*k,Y=l=>tf.y+proj([0,l])[1]*k,lat=y=>proj.invert([0,(y-tf.y)/k])[1];
  const xs=d3.range(Math.floor(lon(0)/step)-1,Math.ceil(lon(R)/step)+1).map(i=>i*step),ys=d3.range(Math.floor(lat(B)/step)-1,Math.ceil(lat(0)/step)+1).map(i=>i*step).filter(v=>Math.abs(v)<84);
  cx.strokeStyle='#15232b26';cx.lineWidth=1;cx.beginPath();xs.forEach(l=>{const x=Math.round(X(l))+.5;cx.moveTo(x,0);cx.lineTo(x,B)});ys.forEach(l=>{const y=Math.round(Y(l))+.5;cx.moveTo(0,y);cx.lineTo(R,y)});cx.stroke();
  const b=7;cx.fillStyle=C.paper;cx.fillRect(0,0,R,b);cx.fillRect(0,B-b,R,b);cx.fillRect(0,0,b,B);cx.fillRect(R-b,0,b,B);cx.fillStyle=C.ink;
  xs.forEach(l=>{const a=Math.max(b,X(l)),z=Math.min(R-b,X(l+step/2));if(z>a){cx.fillRect(a,1.5,z-a,b-3);cx.fillRect(a,B-b+1.5,z-a,b-3)}});
  ys.forEach(l=>{const a=Math.max(b,Y(l+step/2)),z=Math.min(B-b,Y(l));if(z>a){cx.fillRect(1.5,a,b-3,z-a);cx.fillRect(R-b+1.5,a,b-3,z-a)}});
  cx.strokeStyle=C.ink;cx.strokeRect(.5,.5,R-1,B-1);cx.strokeRect(b+.5,b+.5,R-2*b-1,B-2*b-1);
  cx.font='500 12px "Barlow Semi Condensed"';cx.lineWidth=3;cx.lineJoin='round';
  const put=(t,x,y,al)=>{const w=cx.measureText(t).width,l=al==='center'?x-w/2:al==='right'?x-w:x;if(hit(chrome,[l-4,y-12,l+w+4,y+4]))return;degs.push([l-4,y-12,l+w+4,y+4]);cx.textAlign=al;cx.strokeStyle='#eef0e4d0';cx.strokeText(t,x,y);cx.fillStyle=C['ink-2'];cx.fillText(t,x,y)};
  xs.forEach(l=>{const x=X(l);if(x>50&&x<R-50)put(dms(l,'EW'),x,B-b-6,'center')});ys.forEach(l=>{const y=Y(l);if(y>26&&y<B-30){put(dms(l,'NS'),b+6,y-4,'left');put(dms(l,'NS'),R-b-6,y-4,'right')}})}

const hit=(rs,r)=>rs.some(q=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1]);
const mc=document.createElement('canvas').getContext('2d'),wid=new Map(),tw=(t,f,ls=0)=>{const key=f+t;let w=wid.get(key);if(w==null){mc.font=f;wid.set(key,w=mc.measureText(t).width)}return w+ls*t.length};
const kin=()=>{const s=new Set();if(state.sel){const q=[state.sel];while(q.length){const i=q.pop();if(!s.has(i)&&byId.has(i)){s.add(i);byId.get(i).parents.forEach(r=>q.push(r.id))}}}return s};
let kinSet=new Set(),usName,stNames,coNames;

function overlay(now){const k=tf.k,sx=x=>tf.x+x*k,sy=y=>tf.y+y*k,off=(x,y,m=0)=>x<-m||x>W+m||y<-m||y>H+m;
  /* links, bundled by the clusters they join */
  const B=new Map(),end=p=>{const g=at.get(p.id);return g?{key:g.ps[0].id,x:g.x/k,y:g.y/k,R:g.R}:{key:p.id,x:p.x,y:p.y,R:3}};
  if(links&&!graves)for(const l of LEGS){if(!l.on)continue;const a=end(l.a),b=end(l.b);if(a.key===b.key)continue;const s=kinSet.has(l.p.id),key=a.key+'>'+b.key+(s?'*':'');let d=B.get(key);if(!d)B.set(key,d={key,a,b,s,who:new Map(),u:0,vague:true,own:false});
    d.who.set(l.p.id,l);d.u=Math.max(d.u,l.t0?Math.min(1,(now-l.t0)/TRIP):1);if(!l.a.vague&&!l.b.vague)d.vague=false;if(l.p.id===state.sel)d.own=true}
  const arcs=[];B.forEach(d=>{const X0=sx(d.a.x),Y0=sy(d.a.y),X1=sx(d.b.x),Y1=sy(d.b.y),len=Math.hypot(X1-X0,Y1-Y0);if(len<d.a.R+d.b.R+8)return;if(Math.max(X0,X1)<0||Math.min(X0,X1)>W||Math.min(Y0,Y1)>H)return;
    const gi=d3.geoInterpolate(proj.invert([d.a.x,d.a.y]),proj.invert([d.b.x,d.b.y])),n=Math.max(2,Math.min(64,Math.round(len/12))),e=d3.easeCubicInOut(d.u),pt=u=>{const c=proj(gi(u));return[sx(c[0]),sy(c[1])]};
    const u0=(d.a.R+3)/len,u1=Math.min(e,1-(d.b.R+3)/len);if(u1<=u0)return;let s='';d.pts=[];for(let i=0;i<=n;i++){const c=pt(u0+(u1-u0)*i/n);d.pts[i]=c;s+=(i?'L':'M')+c[0].toFixed(1)+','+c[1].toFixed(1)}
    d.d=s;if(e>.6&&len>60){const c=pt(.55),q=pt(.56);d.arrow=`translate(${c[0].toFixed(1)},${c[1].toFixed(1)}) rotate(${(Math.atan2(q[1]-c[1],q[0]-c[0])*180/Math.PI).toFixed(1)})`}else d.arrow=null;arcs.push(d)});
  const w=d=>Math.min(7,.6+1.1*Math.sqrt(d.who.size)*1.2);
  const lk=L.links.selectAll('g').data(arcs,d=>d.key).join(e=>{const g=e.append('g');g.append('path').attr('class','hit');g.append('path').attr('class','ln');g.append('path').attr('class','ar').attr('d','M5,0L-4,-4.2L-2,0L-4,4.2Z');return g});
  lk.attr('class',d=>(d.s?'kin':'')+(d.own?' own':'')+(state.sel&&!d.s?' dim':'')).classed('vague',d=>d.vague);lk.select('.hit').attr('d',d=>d.d);lk.select('.ln').attr('d',d=>d.d).attr('stroke-width',w);
  lk.select('.ar').attr('transform',d=>(d.arrow||'')+` scale(${(.8+w({who:d.who})*.16).toFixed(2)})`).style('display',d=>d.arrow?null:'none');
  /* extent rings, for areas with people in them and areas a link starts or ends at */
  const ends=new Set(),seen=new Set();arcs.forEach(d=>d.who.forEach(l=>[l.a,l.b].forEach(p=>{if(!at.has(p.id))ends.add(p)})));
  const rings=[],ring=(p,R)=>{const r=p.ring*k;if(p.vague&&!seen.has(p.id)&&r>R+4&&r<Math.max(W,H)*1.1&&!off(sx(p.x),sy(p.y),r)){seen.add(p.id);rings.push({p,r})}};
  groups.forEach(g=>g.ps.forEach(p=>ring(p,g.R)));ends.forEach(p=>ring(p,3));
  L.rings.selectAll('circle').data(rings,d=>d.p.id).join('circle').attr('cx',d=>sx(d.p.x)).attr('cy',d=>sy(d.p.y)).attr('r',d=>d.r);
  /* graves */
  L.stones.selectAll('path').data(graves?groups.filter(g=>!off(sx(g.x/k),sy(g.y/k),20)):[],g=>g.ps[0].id).join('path').attr('d','M-5,6V-2.5A5,5 0 0 1 5,-2.5V6ZM-7.5,6H7.5M0,-4.5V2.5M-2.3,-2H2.3').attr('transform',g=>`translate(${(tf.x+g.x).toFixed(1)},${(tf.y+g.y).toFixed(1)})`);
  /* names, most important first; anything that would collide is left out */
  const busy=chrome.slice(),out=[],R0=[0,0,W-pane(),H-80],inR=r=>r[0]>10&&r[2]<R0[2]-10&&r[1]>10&&r[3]<R0[3]-22;
  const vg=groups.filter(g=>!off(tf.x+g.x,tf.y+g.y,g.R));vg.forEach(g=>busy.push([tf.x+g.x-g.R-2,tf.y+g.y-g.R-2,tf.x+g.x+g.R+2,tf.y+g.y+g.R+2]));
  const F='600 14px "Barlow Semi Condensed"',F2='500 13px "Barlow Semi Condensed"';
  const wires=arcs.flatMap(d=>d.pts.map(c=>[c[0]-4,c[1]-4,c[0]+4,c[1]+4])).concat(degs);
  const sel=state.sel&&S.get(state.sel);
  if(sel&&!sel.gone&&sel.o>.05){const q=pos(sel,now),t=sel.p.name,l=tw(t,'600 15px "Barlow Semi Condensed"'),g=at.get(sel.pl),gx=g?tf.x+g.x:q[0],gy=g?tf.y+g.y:q[1],R=g?g.R:6;
    const o=[[gx+R+10+l/2,q[1]],[gx-R-10-l/2,q[1]],[gx,gy-R-14]].map(([x,y])=>({x,y,r:[x-l/2-4,y-10,x+l/2+4,y+10]})),ok=o.filter(c=>inR(c.r)&&!hit(busy,c.r)),b=ok.find(c=>!hit(wires,c.r))||ok[0];
    if(b){busy.push(b.r);out.push({key:'sel',c:'sel',t,x:b.x,y:b.y+5,lead:Math.abs(b.y-q[1])<2&&Math.abs(b.x-q[0])-l/2>14?[q[0]+(b.x>q[0]?8:-8),b.x+(b.x>q[0]?-l/2-3:l/2+3),q[1]]:null})}}
  vg.sort((a,b)=>b.m.length-a.m.length).forEach(g=>{const n=g.m.length,t=g.name,c=n>1?` ${n}`:'',l=tw(t,F)+(c?tw(c,F2)+3:0),X=tf.x+g.x,Y=tf.y+g.y,R=g.R;
    const at4=[[X,Y+R+12],[X,Y-R-11],[X+R+8+l/2,Y],[X-R-8-l/2,Y]].map(([x,y])=>({x,y,r:[x-l/2-3,y-9,x+l/2+3,y+9]})).filter(o=>inR(o.r)&&!hit(busy,o.r)),b=at4.find(o=>!hit(wires,o.r))||at4[0];if(b){const{x,y,r}=b;busy.push(r);out.push({key:'g'+g.ps[0].id,c:'place'+(g.ps.every(p=>p.vague)?' vague':''),t,n:c,x,y:y+5,g})}});
  busy.push(...wires);
  const add=(key,c,t,x,y,f,ls,h,slide=0)=>{if(off(x,y,slide))return;const l=tw(t,f,ls),box=y=>[x-l/2-3,y-h*.62,x+l/2+3,y+h*.62],d=[0,-1,1].slice(0,slide?3:1).find(d=>{const r=box(y+d*slide);return inR(r)&&!hit(busy,r)});if(d==null)return;y+=d*slide;busy.push(box(y));out.push({key,c,t,x,y:y+h*.36,ls,f})};
  WATER.forEach(([t,lo,la,s,a,b])=>{if(k<a||k>b)return;const c=proj([lo,la]),z=Math.round(s*Math.min(1.35,Math.max(.95,.8+Math.log(k/a+1)*.18))),f=`italic 400 ${z}px Caslon`;add('w'+t,'water',t,sx(c[0]),sy(c[1]),f,z*.06,z)});
  if(k<8.5)usName.forEach(n=>{const f='600 13px "Barlow Semi Condensed"',t=n.t.toUpperCase();if(n.w*k>tw(t,f,2)*.95&&n.h*k>16)add('c'+n.t,'land',t,sx(n.x),sy(n.y),f,2,13)});
  else usName.forEach(n=>{if(n.t==='United States')return;const f='600 14px "Barlow Semi Condensed"',t=n.t.toUpperCase();if(n.w*k>tw(t,f,3))add('c'+n.t,'land',t,sx(n.x),sy(n.y),f,3,14)});
  if(k>=8.5)stNames.forEach(n=>{const z=k>60?16:13,ls=k>60?4:1.6,f=`600 ${z}px "Barlow Semi Condensed"`,t=n.t.toUpperCase();if(n.w*k>tw(t,f,ls)*.95&&n.h*k>18)add('s'+n.t,'land',t,sx(n.x),sy(n.y),f,ls,z,n.h*k*.25)});
  if(k>110)counties().names.forEach((n,i)=>{const x=sx(n.x),y=sy(n.y);if(off(x,y,150))return;const f='500 12px "Barlow Semi Condensed"',t=n.t.toUpperCase();if(n.w*k>tw(t,f,1.4)+8)add('k'+i,'county',t,x,y,f,1.4,12,n.h*k*.27)});
  const mt=[];if(!graves)P.forEach(p=>{if(p.cem||at.has(p.id)||!ends.has(p)&&(p.vague||k<30))return;const x=sx(p.x),y=sy(p.y);if(off(x,y))return;mt.push({p,x,y});if(k>(p.vague?7:60)){const nm=alone(p),l=tw(nm,F2),[d,r]=[1,-1].map(d=>[d,d>0?[x+5,y-8,x+l+11,y+8]:[x-l-11,y-8,x-5,y+8]]).find(o=>inR(o[1])&&!hit(busy,o[1]))||[];if(r){busy.push(r);out.push({key:'m'+p.id,c:'empty',t:nm,x:x+d*(8+l/2),y:y+4,g:{ps:[p]}})}}});
  L.marks.selectAll('circle').data(mt,d=>d.p.id).join('circle').attr('r',2.4).attr('cx',d=>d.x).attr('cy',d=>d.y);
  const tx=L.names.selectAll('g').data(out,d=>d.key).join(e=>{const g=e.append('g');g.append('path');g.append('text');return g}).attr('class',d=>d.c);
  tx.select('path').attr('d',d=>d.lead?`M${d.lead[0]},${d.lead[2]}H${d.lead[1]}`:null);
  tx.select('text').attr('x',d=>d.x.toFixed(1)).attr('y',d=>d.y.toFixed(1)).attr('style',d=>d.f?`font:${d.f};letter-spacing:${d.ls}px`:null).each(function(d){const s=d.t+'|'+(d.n||'');if(this._s===s)return;this._s=s;this.textContent=d.t;if(d.n){const n=document.createElementNS('http://www.w3.org/2000/svg','tspan');n.textContent=d.n;n.setAttribute('dx',3);this.appendChild(n)}});
}
function pos(s,now){let p=P.get(s.pl),x=p.x,y=p.y;if(s.fl){const u=(now-s.fl.t0)/TRIP;if(u<1)[x,y]=proj(s.fl.i(d3.easeCubicInOut(u)))}return[tf.x+x*tf.k+s.ox,tf.y+y*tf.k+s.oy]}
const spotOf=now=>p=>{const s=S.get(p.id);if(!s.pl||s.o<.02)return null;const[x,y]=pos(s,now);if(hit(chrome,[x-3,y-3,x+3,y+3]))return null;return{x,y,r:s.r,o:s.o,hollow:P.get(s.pl).vague}};
/* one frame; keeps running while anything is still settling */
function render(){const now=performance.now(),dt=Math.min(60,now-last);last=now;group();let live=false;const e=still?1:1-Math.exp(-dt/85),f=still?1:1-Math.exp(-dt/140);
  S.forEach(s=>{if(!s.pl)return;const dx=s.tx-s.ox,dy=s.ty-s.oy;if(!s.gone){if(Math.abs(dx)+Math.abs(dy)>.3){s.ox+=dx*e;s.oy+=dy*e;s.r+=(s.tr-s.r)*e;live=true}else{s.ox=s.tx;s.oy=s.ty;s.r=s.tr}}
    if(Math.abs(s.to-s.o)>.01){s.o+=(s.to-s.o)*f;live=true}else s.o=s.to;if(s.fl){if(now-s.fl.t0>=TRIP)s.fl=null;live=true}});
  if(LEGS.some(l=>l.on&&l.t0&&now-l.t0<TRIP+50))live=true;
  if(dirty){draw();dirty=false;scale()}overlay(now);A.dots.set(spotOf(now));return live}
function wake(){if(timer||state.view!=='map')return;last=performance.now();timer=d3.timer(()=>{if(state.view!=='map'||!render()&&!dirty){timer.stop();timer=null}})}
function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;svg.attr('width',W).attr('height',H);zoom.extent([[0,0],[W,H]]);furniture()}
function furniture(){const c=document.querySelector('#cartouche').getBoundingClientRect(),v=document.querySelector('#views').getBoundingClientRect();
  for(const[n,x]of[['shift',pane()],['head',c.bottom+16],['fx',wide()?v.left:0],['fy',v.bottom+(wide()?12:4)]])el.style.setProperty('--'+n,x+'px');
  chrome=[...document.querySelectorAll('#cartouche,#views,#q,#lines'),...el.querySelectorAll('.key,.zoom,.fly')].filter(e=>e.offsetParent!==null||e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return[r.left-5,r.top-5,r.right+5,r.bottom+5]}).filter(r=>r[2]-r[0]>12);
  if(state.sel&&!wide())chrome.push([0,innerHeight*.38-80,W,H]);dirty=true}

/* ---------- moving the chart ---------- */
let moved=false;
const aim=(b,max=6000)=>{const a=area(),[x0,y0]=b[0],[x1,y1]=b[1],k=Math.min(max,a.w/Math.max(x1-x0,1e-4),a.h/Math.max(y1-y0,1e-4));return d3.zoomIdentity.translate((a.l+a.r)/2,(a.t+a.b)/2).scale(k).translate(-(x0+x1)/2,-(y0+y1)/2)};
const fly=(t,ms=1500)=>{moved=true;const s=d3.select(surf);s.interrupt();still||!ms?s.call(zoom.transform,t):s.transition().duration(ms).ease(d3.easeCubicInOut).call(zoom.transform,t)};
const llb=b=>{const p=proj([b[0],b[3]]),q=proj([b[2],b[1]]);return[p,q]};
function home(ms){const pts=[...P.values()];const x=d3.extent(pts,p=>p.x),y=d3.extent(pts,p=>p.y),w=Math.max(x[1]-x[0],20);fly(aim([[x[0]-w*.05,y[0]],[x[1]+w*.05,y[1]]],40),ms);moved=false}
function flyGroup(ps){const x=d3.extent(ps,p=>p.x),y=d3.extent(ps,p=>p.y),one=ps.length===1;if(one){const p=ps[0],r=p.vague?p.ring*1.15:.55;return fly(aim([[p.x-r,p.y-r],[p.x+r,p.y+r]]))}
  const px=Math.max((x[1]-x[0])*.18,.02),py=Math.max((y[1]-y[0])*.18,.02);fly(aim([[x[0]-px,y[0]-py],[x[1]+px,y[1]+py]],Math.max(tf.k*2.2,3000)))}
function show(id){const s=S.get(id);if(!s||s.gone)return;const p=P.get(s.pl),X=tf.x+p.x*tf.k+s.tx,Y=tf.y+p.y*tf.k+s.ty,a=area();if(X>a.l+10&&X<a.r-10&&Y>a.t&&Y<a.b)return;
  fly(d3.zoomIdentity.translate((a.l+a.r)/2-s.tx,(a.t+a.b)/2-s.ty).scale(tf.k).translate(-p.x,-p.y),800)}
function setGraves(on){graves=on;el.querySelectorAll('.sw button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.t==='graves')===graves));K.box.classList.toggle('graves',graves);S.forEach(s=>s.slot=-1);seatAll(true);refit()}
const step=f=>{const s=d3.select(surf),a=area(),c=[(a.l+a.r)/2,(a.t+a.b)/2];s.interrupt();still?s.call(zoom.scaleBy,f,c):s.transition().duration(300).call(zoom.scaleBy,f,c)};

/* ---------- key ---------- */
let missing=[],K;
function count(){const y=state.year,dead=D.people.filter(p=>!p.living&&A.shown(p)),priv=D.people.filter(p=>p.living&&A.shown(p)).length;
  missing=dead.filter(p=>S.get(p.id).gone&&(graves?!p.grave:y==null||!p.b&&!p.d&&!S.get(p.id).use.length?y==null:A.status(p,y)==='alive'));
  const n=missing.length;if(!K)return;
  K.count.innerHTML=graves?`${ex(n)} without a mapped grave`:y==null?`${ex(n)} without a recorded place`:`${ex(n)} alive in ${y}, place not known`;K.count.disabled=!n;
  K.rule.textContent=graves?(y==null?'Each person is at their burial place.':`Burials up to ${y}. Each person is at their burial place.`):y==null?'Each person is at the most exact place recorded for them. If two are equally exact, the later one. If only a grave is known, they are there.':`Each person is at their last recorded place as of ${y}. They fade over the ${FADE} years after death.`;
  const s=state.sel&&byId.get(state.sel);K.sel.textContent=s&&S.get(s.id).gone?(s.living?`${s.name} is living, so no place is shown.`:graves?`${s.name} has no mapped grave${y==null?'':' by '+y}.`:`${s.name} is not on the map${y==null?': no place recorded':' in '+y}.`):'';
  K.priv.textContent=`${priv} living people are not mapped, for privacy.`;
  if(!K.list.hidden)list()}
function list(){K.names.innerHTML=missing.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=>`<li><button data-id="${p.id}">${esc(p.name)}<small>${A.life(p)}</small></button></li>`).join('')}
function toggleList(on){K.list.hidden=!on;K.body.hidden=on;K.count.setAttribute('aria-expanded',on);if(on)list();refit()}
const refit=()=>{furniture();wake()};
function scale(){const a=area(),la=proj.invert([0,((a.t+a.b)/2-tf.y)/tf.k])[1],kpp=KM*Math.cos(la*Math.PI/180)/tf.k,bar=u=>{const max=84*kpp/u,e=10**Math.floor(Math.log10(max)),n=[5,2,1].find(m=>m*e<=max)*e;return[n,n*u/kpp]},[mi,wm]=bar(1.609344),[km,wk]=bar(1);
  K.scale.innerHTML=`<svg width="190" height="22" aria-hidden="true"><path d="M1,5V10H${wm.toFixed(1)}V5M1,15V10H${wk.toFixed(1)}V15"/></svg><span>${mi} mi, ${km} km</span>`}

function mountMap(node){el=node;build();prepare();
  const nm=geo.feats.map(f=>{const o=AT[f.properties.name];return nameAt(f,o?o[0]:f.properties.name,o&&o.slice(1))});usName=nm.sort((a,b)=>b.w*b.h-a.w*a.h);stNames=geo.states.map(f=>nameAt(f,f.properties.name,{Michigan:[-84.8,43.4],Maryland:[-76.9,39.5],Florida:[-81.6,28.2],Louisiana:[-92.4,31]}[f.properties.name]));
  el.innerHTML=`<div class="surf" tabindex="0" role="group" aria-label="Chart. Drag or use the arrow keys to move, plus and minus to zoom."><canvas></canvas><svg aria-hidden="true"><g class="rings"></g><g class="links"></g><g class="marks"></g><g class="stones"></g><g class="names"></g></svg></div>
  <div class="fly" role="group" aria-label="Fly to a place">${HUBS.map((h,i)=>`<button data-h="${i}">${h[0]}</button>`).join('')}</div>
  <div class="zoom" role="group" aria-label="Zoom"><button data-z="in" aria-label="Zoom in"><svg viewBox="0 0 16 16"><path d="M8 2v12M2 8h12"/></svg></button><button data-z="out" aria-label="Zoom out"><svg viewBox="0 0 16 16"><path d="M2 8h12"/></svg></button><button data-z="home" aria-label="Show the whole map"><svg viewBox="0 0 16 16"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg></button></div>
  <section class="key" aria-label="Key"><button class="fold" aria-expanded="true">Key</button><div class="in">
    <div class="sw" role="group" aria-label="Where to put each person"><button data-t="lives" aria-pressed="true">Places lived</button><button data-t="graves" aria-pressed="false">Graves</button></div>
    <p class="sel" aria-live="polite"></p>
    <div class="body"><p class="rule"></p><ul>
      <li><svg viewBox="0 0 34 22"><circle cx="12" cy="11" r="5" class="so"/><circle cx="24" cy="11" r="5" class="so"/></svg>Town, township or exact spot known</li>
      <li><svg viewBox="0 0 34 22"><circle cx="17" cy="11" r="10" class="ri"/><circle cx="17" cy="11" r="4.4" class="ho"/></svg>Only a county, state or country known. The ring is as big as that area</li>
      <li class="lk"><svg viewBox="0 0 34 22"><path d="M2,17Q17,1 32,13" class="ln"/></svg><span>Straight link over the globe between two places recorded for one person, not the way they travelled. Dashed if one end is only an area. <button data-t="links">Hide links</button></span></li>
      <li class="gr"><svg viewBox="0 0 34 22"><path d="M12,17V8.5A5,5 0 0 1 22,8.5V17ZM9.5,17H24.5M17,6.5V13.5M14.7,9H19.3" class="st"/></svg>Cemetery, with the people buried there around it</li></ul></div>
    <button class="count" aria-expanded="false"></button>
    <div class="list" hidden><ol></ol><p class="priv"></p></div>
    <div class="scale"></div></div></section>`;
  surf=el.querySelector('.surf');cv=el.querySelector('canvas');cx=cv.getContext('2d');svg=d3.select(surf).select('svg');for(const n of['rings','links','marks','stones','names'])L[n]=svg.select('.'+n);
  const q=s=>el.querySelector('.key '+s);K={box:el.querySelector('.key'),count:q('.count'),rule:q('.rule'),sel:q('.sel'),priv:q('.priv'),list:q('.list'),body:q('.body'),names:q('ol'),scale:q('.scale')};
  const c0=proj([-170,78]),c1=proj([75,-35]);
  zoom=d3.zoom().scaleExtent([1.5,9000]).translateExtent([c0,c1]).on('zoom',e=>{tf=e.transform;if(e.sourceEvent)moved=true;dirty=true;wake()}).on('start.c',()=>surf.classList.add('drag')).on('end.c',()=>surf.classList.remove('drag'));
  d3.select(surf).call(zoom);
  surf.addEventListener('keydown',e=>{const d={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]}[e.key];if(d){e.preventDefault();moved=true;fly(d3.zoomIdentity.translate(tf.x+d[0],tf.y+d[1]).scale(tf.k),180)}else if(e.key==='+'||e.key==='=')step(1.8);else if(e.key==='-')step(1/1.8);else if(e.key==='0')home()});
  /* a drag, pinch or double click that starts on a person still moves the chart */
  const dl=document.getElementById('dots');for(const t of['mousedown','dblclick'])dl.addEventListener(t,e=>{if(state.view==='map')surf.dispatchEvent(new MouseEvent(t,e))});
  for(const t of['touchstart','touchmove','touchend','touchcancel'])dl.addEventListener(t,e=>{if(state.view!=='map')return;if(t==='touchmove')e.preventDefault();surf.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,view:window,touches:[...e.touches],targetTouches:[...e.targetTouches],changedTouches:[...e.changedTouches]}))},{passive:false});
  svg.on('click',e=>{const d=d3.select(e.target.closest('.names g')||null).datum();if(d&&d.g)flyGroup(d.g.ps)}).on('dblclick',e=>{if(e.target.closest('.names g.place'))e.stopPropagation()});
  svg.on('pointermove',e=>{const g=e.target.closest('.links g');if(g){const d=d3.select(g).datum(),w=[...d.who.values()],l=w[0];A.tip(e,`${w.length===1?esc(l.p.name):ex(w.length)}<small>${w.length>1?w.slice(0,6).map(x=>esc(x.p.name)).join('<br>')+(w.length>6?`<br>and ${w.length-6} more`:'')+'<br>':''}${esc(w.length===1?`${l.a.name} to ${l.b.name}${l.y?', recorded by '+l.y:''}`:`${groupName(l.a)} to ${groupName(l.b)}`)}</small>`);return}
    const n=e.target.closest('.names g.place');if(n){const d=d3.select(n).datum().g;return A.tip(e,`${esc(d.name)}<small>${ex(d.m.length)}${d.ps.length>1?` in ${d.ps.length} ${graves?'cemeteries':'places'}`:''}. Click to go there</small>`)}A.tip()}).on('pointerleave',()=>A.tip());
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h){moved=true;fly(aim(llb(HUBS[b.dataset.h][1])),2000)}else if(b.dataset.z){b.dataset.z==='home'?home():(moved=true,step(b.dataset.z==='in'?2:.5))}
    else if(b.dataset.id)A.select(b.dataset.id);else if(b===K.count)toggleList(K.list.hidden);else if(b.className==='fold'){const o=K.box.classList.toggle('shut');b.setAttribute('aria-expanded',!o);refit()}
    else if(b.dataset.t){if(b.dataset.t==='links'){links=!links;b.textContent=links?'Hide links':'Show links';return wake()}
      setGraves(b.dataset.t==='graves')}};
  if(innerWidth<=820){K.box.classList.add('shut');q('.fold').setAttribute('aria-expanded',false)}
  document.fonts.load('600 14px "Barlow Semi Condensed"').then(()=>Promise.all([document.fonts.load('500 12px "Barlow Semi Condensed"'),document.fonts.load('italic 14px Caslon')])).then(()=>{wid.clear();refit()});
}
const groupName=p=>{const g=at.get(p.id);return g?g.name:p.name};

A.register({id:'map',label:'Map',note:'Where each person was born, lived and died, on one chart.',
  mount:mountMap,
  enter(at){kinSet=kin();size();seatAll(false);S.forEach(s=>{s.o=s.to;s.fresh=true});if(!mount){mount=true;d3.select(surf).call(zoom.transform,d3.zoomIdentity);home(0);if(state.sel){grouped=null;group();show(state.sel)}}
    grouped=null;group();S.forEach(s=>{s.ox=s.tx;s.oy=s.ty;s.r=s.tr});dirty=true;draw();dirty=false;scale();overlay(performance.now());A.dots.move(spotOf(performance.now()),{duration:900});if(P.has(at)){setGraves(true);flyGroup([P.get(at)])}},
  leave(){d3.select(surf).interrupt();if(timer){timer.stop();timer=null}A.tip()},
  year(){seatAll(true);wake()},
  select(id){kinSet=kin();if(state.year!=null)seatAll(false);else count();if(id&&K.list&&!wide())K.box.classList.add('shut');refit();group();if(id)show(id);setTimeout(()=>state.view==='map'&&refit(),420)},
  filter(){seatAll(false);wake()},
  resize(){size();if(!moved)home(0);wake()}});
})();
