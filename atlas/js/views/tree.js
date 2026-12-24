/* Tree: a compass rose of ancestors around Sam and Madeline, and a descent chart around any one person. */
(function(){
const A=Atlas,{byId,state,esc}=A,PEOPLE=A.D.people,ROOTS=['sam-kuhns','madeline-rohn'],NICK={'sam-kuhns':'Sam','madeline-rohn':'Madeline'};
const FS=12.5,FONT=`600 ${FS}px "Barlow Semi Condensed"`,WIDE=[0,78,130,182,238,304,376,462,564],TIGHT=[0,78,130,182,238,304,372,434,494],LONG=[0,78,130,182,238,306,390,480,582],OUT=8,SETS=[WIDE,TIGHT,LONG].map(a=>[...a,...[1,2,3,4,5,6].map(i=>a[8]+30*i)]),DEG=Math.PI/180;
const EVS=[['proven','Proven by a record'],['likely','Likely'],['tree-claim','Family tree claim only'],['weak','Weak']];
const narrow=()=>innerWidth<=820,ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const pol=(r,t)=>[r*Math.cos(t),r*Math.sin(t)],par=p=>p.parents.map(q=>({...q,p:byId.get(q.id)})).filter(q=>q.p);
const evOf=(c,p)=>byId.get(c).parents.find(q=>q.id===p)?.ev;
let RAD=SETS[0],el,svg,zoom,G={},T=d3.zoomIdentity,L=null,mode='rose',root=null,proven=false,cut=99,half=0,path=null,placed=[],timers=[],measured=new Map(),boxKey='';

/* ---- names: birth surname for women, no titles or nicknames; the panel keeps the full form ---- */
const names=new Map();function nm(p){if(names.has(p.id))return names.get(p.id);
  let s=p.name.replace(/^(1LT|2LT|Pvt|Sgt|Lieut|Lt|Capt|Col|Maj|Cpl|Rev|Dr)\.? /,'').replace(/["“][^"”]*["”]\s*/g,'').replace(/\(or [^)]*\)\s*/g,'');const m=s.match(/^(.*?)\(([^)]+)\)\s+\S/);
  if(m)s=m[1].trim()+' '+m[2];s=s.replace(/[()]/g,'').replace(/\s+/g,' ').trim();
  const w=s.split(' '),suf=w.length>2&&/^(Jr|Sr|II|III|IV)\.?$/.test(w.at(-1))?' '+w.pop():'',last=(w.length>1?w.pop():'')+suf;let first=w.shift()||'';
  for(const x of w){if((first+' '+x).length>13)break;first+=' '+x}
  const r={first,last,full:(first+' '+last).trim()};names.set(p.id,r);return r}
const cx2=document.createElement('canvas').getContext('2d');
const tw=s=>{if(!measured.has(s)){cx2.font=FONT;measured.set(s,cx2.measureText(s).width)}return measured.get(s)};

/* ---- kinship, from parent and partner links only ---- */
const ups=new Map();function up(id){if(ups.has(id))return ups.get(id);const m=new Map([[id,{d:0,via:null}]]),q=[id];
  for(const i of q)par(byId.get(i)).forEach(x=>{if(!m.has(x.id)){m.set(x.id,{d:m.get(i).d+1,via:i});q.push(x.id)}});ups.set(id,m);return m}
const chain=(from,to)=>{const m=up(from),a=[];for(let i=to;i;i=m.get(i).via)a.push(i);return a}; // to ... from
function blood(id,r){const a=up(id),b=up(r);let best=null;a.forEach((v,k)=>{const w=b.get(k);if(w&&(!best||v.d+w.d<best.d1+best.d2))best={d1:v.d,d2:w.d,top:k}});return best}
const sx=(p,m,f,n)=>p.sex==='M'?m:p.sex==='F'?f:n,great=(n,w)=>n<1?w:n<2?'great-'+w:ord(n)+' great-'+w;
function word(id,r,b){const p=byId.get(id),{d1,d2}=b;
  if(!d1&&!d2)return'';if(!d1)return d2<2?sx(p,'father','mother','parent'):great(d2-2,sx(p,'grandfather','grandmother','grandparent'));
  if(!d2)return d1<2?sx(p,'son','daughter','child'):great(d1-2,sx(p,'grandson','granddaughter','grandchild'));
  const x=byId.get(chain(id,b.top)[1]),y=byId.get(chain(r,b.top)[1]),shared=x.parents.filter(q=>y.parents.some(z=>z.id===q.id)).length,h=shared===1&&x.parents.length>1&&y.parents.length>1?'half-':'';
  if(d1===1&&d2===1)return h+sx(p,'brother','sister','sibling');
  if(d1===1)return (h&&d2>2?'half ':h)+great(d2-2,sx(p,'uncle','aunt','uncle or aunt'));if(d2===1)return (h&&d1>2?'half ':h)+great(d1-2,sx(p,'nephew','niece','nephew or niece'));
  const n=Math.min(d1,d2)-1,k=Math.abs(d1-d2);return h+ord(n)+' cousin'+(k?k===1?' once removed':k===2?' twice removed':` ${k} times removed`:'')}
const relation=id=>ROOTS.map(r=>[r,blood(id,r)]).find(x=>x[1]);
const nonblood=new Set();{const bl=new Set(PEOPLE.filter(p=>relation(p.id)).map(p=>p.id)),q=[];const add=i=>{if(byId.has(i)&&!bl.has(i)&&!nonblood.has(i)){nonblood.add(i);q.push(i)}};
  bl.forEach(i=>byId.get(i).spouses.forEach(add));for(const i of q){const p=byId.get(i);[...p.spouses,...p.children,...p.parents.map(x=>x.id)].forEach(add)}}
/* -> {text, ids: chain of people to light} */
function kin(id){const p=byId.get(id),r=relation(id);
  if(r){const[k,b]=r;if(id===k)return{text:k===ROOTS[0]?'Engaged to Madeline':'Engaged to Sam',ids:[id]};return{text:`${NICK[k]}'s ${word(id,k,b)}`,ids:[...chain(id,b.top).reverse(),...chain(k,b.top).slice(1)]}}
  const s=p.spouses.find(i=>byId.has(i)&&relation(i));if(s){const k=kin(s);return{text:`${sx(p,'Husband','Wife','Partner')} of ${k.text}`,ids:[id,...k.ids]}}
  const c=p.children.find(i=>byId.has(i)&&relation(i));if(c){const k=kin(c);return{text:`${sx(p,'Father','Mother','Parent')} of ${k.text}`,ids:[id,...k.ids]}}
  return{text:nonblood.has(id)?'Relative by marriage':'',ids:[id]}}

/* ---- which people stand on proven links, walking out from the centre. A living person's own parents are taken as known. ---- */
const okLink=(c,q)=>q.ev==='proven'||c.living;
function reach(starts){const seen=new Set(starts),q=[...starts];for(const i of q)par(byId.get(i)).forEach(x=>{if(!seen.has(x.id)&&okLink(byId.get(i),x)){seen.add(x.id);q.push(x.id)}});return seen}
function down(start,test){const seen=new Set(start),q=[...start];for(const i of q)byId.get(i).children.forEach(c=>{const x=byId.get(c);if(!x||seen.has(c))return;const l=x.parents.find(y=>y.id===i);if(l&&test(x,l)){seen.add(c);q.push(c)}});return seen}
let keep=new Set();function computeKeep(){const c=mode==='rose'?ROOTS:[root],anc=reach(c);keep=down(anc,okLink);[...keep].forEach(i=>byId.get(i).spouses.forEach(s=>{if(byId.has(s)&&!byId.get(s).direct)keep.add(s)}));
  const all=new Set(c.flatMap(i=>[...up(i).keys()]));return[anc.size-c.length,all.size-c.length]}

/* ---- where a person with no recorded dates can stand in time: after the parents, before the children ---- */
const est=new Map(PEOPLE.filter(p=>p.b).map(p=>[p.id,p.b.y])),guess=p=>est.get(p.id)??null;
{const known=a=>a.map(i=>est.get(i)).filter(v=>v!=null),todo=PEOPLE.filter(p=>!p.b),put1=(p,v)=>v!=null&&!est.has(p.id)&&est.set(p.id,v);
 const spread=()=>{for(let i=0;i<9;i++)todo.forEach(p=>{const a=known(p.parents.map(x=>x.id)),b=known(p.spouses),c=known(p.children);put1(p,a.length?d3.max(a)+28:b.length?b[0]:c.length?d3.min(c)-28:null)})};
 spread();todo.forEach(p=>{if(p.gen!=null)put1(p,d3.median(PEOPLE.filter(q=>q.b&&q.gen===p.gen),q=>q.b.y)??1996-28*p.gen)});spread()}
function when(p){const y=state.year;if(y==null)return'alive';const s=A.status(p,y);if(s!=='unknown')return s;const g=guess(p);if(g==null||y<g)return'unborn';if(p.living)return'guess';return y>(p.d?p.d.y:g+75)?'dead':'guess'}

/* ---- layout: polar positions around the centre, at scale s ---- */
const slotKids=p=>{const a=par(p).sort((x,y)=>(x.p.sex==='F')-(y.p.sex==='F')),f=a.filter(q=>q.p.sex!=='F'),m=a.filter(q=>q.p.sex==='F'),o=[...f];
  if(!f.length)o.push({miss:'father'});o.push(...m);if(!m.length&&f.length<2)o.push({miss:'mother'});return o};
const wt=new Map(),dep=new Map();function weigh(p){if(wt.has(p.id))return wt.get(p.id);wt.set(p.id,1);const k=slotKids(p);const w=k.some(q=>q.p)?d3.sum(k,q=>q.p?weigh(q.p):.5):1;
  dep.set(p.id,1+(d3.max(k,q=>q.p?dep.get(q.p.id):0)||0));wt.set(p.id,w);return w}
ROOTS.forEach(r=>weigh(byId.get(r)));

function elbow(a,b){const rc=Math.max(a.r+2,b.r-9),pts=[pol(a.r,a.th),pol(rc,a.r?a.th:b.fan??a.th)],t0=a.r?a.th:b.fan??a.th;for(let i=1;i<=10;i++)pts.push(pol(rc,t0+(b.th-t0)*i/10));pts.push(pol(b.r,b.th));return pts}
function newLayout(s){return{s,nodes:new Map(),links:[],ticks:[],spare:0}}
function put(l,id,g,th,o){const r=o.r??RAD[g]*l.s,n={id,p:byId.get(id),g,th,r,size:5,...o};n.r=r;[n.x,n.y]=pol(r,th);if(!l.nodes.has(id))l.nodes.set(id,n);return n}
/* angle a branch needs so that its own name and every name beyond it can be read */
function need(l,p,g){const m=l.need||=new Map();if(m.has(p.id))return m.get(p.id);m.set(p.id,0);const R=RAD[g]*l.s,k=slotKids(p),leaf=!k.some(q=>q.p)||!RAD[g+1];
  const own=g>OUT?9/R:(leaf?g<4?30:21:g<4?l.arcs?58:30:29)/R,v=leaf?own:Math.max(own,d3.sum(k,q=>q.p?need(l,q.p,g+1):9/RAD[g+1]/l.s));m.set(p.id,v);return v}
const split=(l,p,g,a0,a1,flip)=>{const k=slotKids(p);if(flip)k.reverse();const leaf=!k.some(q=>q.p),W=k.map(q=>q.p?need(l,q.p,g+1):9/RAD[g+1]/l.s),tot=d3.sum(W);let a=a0;return k.map((q,i)=>{const b=a+(a1-a0)*(leaf?1/k.length:W[i]/tot),o={q,a0:a,a1:b,leaf};a=b;return o})};
/* a person stands midway between their two parents */
const mid=(l,p,g,a0,a1,flip)=>{if(!RAD[g+1]||!slotKids(p).some(q=>q.p))return(a0+a1)/2;const t=split(l,p,g,a0,a1,flip).map(o=>o.q.p?mid(l,o.q.p,g+1,o.a0,o.a1,flip):(o.a0+o.a1)/2);return(t[0]+t.at(-1))/2};
function ancestors(l,n,flip){n.leaf=!slotKids(n.p).some(q=>q.p);if(!RAD[n.g+1])return;
  split(l,n.p,n.g,n.a0,n.a1,flip).forEach(({q,a0,a1,leaf})=>{
    if(q.p&&!l.nodes.has(q.id)){const m=put(l,q.id,n.g+1,mid(l,q.p,n.g+1,a0,a1,flip),{a0,a1,kid:n.id,up:true,fan:n.fan});l.links.push({a:n.id,b:q.id,ev:q.ev,g:m.g,pts:elbow(n,m)});ancestors(l,m,flip)}
    else if(!q.p){const th=(a0+a1)/2;l.ticks.push({of:n.id,who:q.miss,g:n.g+1,r:RAD[n.g+1]*l.s,th,leaf,mid:n.th,sd:Math.sign(th-n.th)})}})}

/* relatives: every non-ancestor joins the brothers and sisters of the direct person they are closest to */
const groups=new Map(),loose=[];(()=>{const key=new Map(),q=[];const add=(i,k)=>{const p=byId.get(i);if(p&&!p.direct&&!key.has(i)&&k){key.set(i,k);q.push(i)}};
  const kidOf=new Map();ROOTS.forEach(r=>up(r).forEach((v,k)=>v.via&&kidOf.set(k,v.via)));
  PEOPLE.filter(p=>p.direct).sort((a,b)=>a.gen-b.gen).forEach(p=>{p.children.forEach(c=>add(c,kidOf.get(p.id)))});
  PEOPLE.filter(p=>p.direct).forEach(p=>p.spouses.forEach(c=>add(c,kidOf.get(p.id)||p.id)));
  for(const i of q){const p=byId.get(i);[...p.spouses,...p.children,...p.parents.map(x=>x.id)].forEach(j=>add(j,key.get(i)))}
  const sib=(i,k)=>byId.get(i).parents.some(x=>byId.get(k).parents.some(y=>y.id===x.id)),out=new Set();
  key.forEach((k,i)=>{if(!groups.has(k))groups.set(k,[])});
  groups.forEach((a,k)=>{const mem=[...key].filter(x=>x[1]===k).map(x=>x[0]).sort((x,y)=>(sib(y,k)-sib(x,k))||(byId.get(x).b?.y||9999)-(byId.get(y).b?.y||9999));
    const walk=i=>{if(out.has(i)||key.get(i)!==k)return;out.add(i);a.push({id:i,sib:sib(i,k)});byId.get(i).spouses.forEach(walk);byId.get(i).children.forEach(walk)};mem.forEach(walk)});
  PEOPLE.forEach(p=>{if(!p.direct&&!key.has(p.id))loose.push(p.id)})})();
/* small dots fill the free places nearest the parents, never on top of a name */
function relatives(l,n,G0){const a=groups.get(n.id);if(!a||n.rel||!RAD[n.g+1])return;const R=RAD[n.g+1]*l.s,gap=6.8,c=[];let half=Math.max((n.a1-n.a0)/2*R,20);if(!n.g)half=R*.75;
  for(let row=0;row<8;row++){const r=R-16-row*6.8;if(r<n.r+8)break;for(let o=n.g?5:gap/2;o<half*1.6;o+=gap)[1,-1].forEach(d=>c.push({r,th:n.th+d*o/r,q:row*11+o+(o>half*r/R?80:0)}))}
  const slots=[];c.sort((x,y)=>x.q-y.q).forEach(s=>{if(slots.length>=a.length)return;const[x,y]=pol(s.r,s.th),pt=[[x+l.cx,y+l.cy]];if(G0.free(pt,'',2.6)){G0.take(pt,'',2.8);slots.push(s)}});
  c.forEach(s=>{if(slots.length<a.length&&slots.every(q=>Math.hypot(q.r*Math.cos(q.th)-s.r*Math.cos(s.th),q.r*Math.sin(q.th)-s.r*Math.sin(s.th))>5.5)){s.over=true;slots.push(s)}});
  slots.sort((x,y)=>x.th-y.th||x.r-y.r);a.forEach((m,i)=>{const s=slots[i];if(s)put(l,m.id,n.g,s.th,{r:s.r,size:m.sib?2.9:2.2,rel:true,over:s.over})})}

function rose(s){const l=newLayout(s),only=narrow()?half:-1;l.arcs=true;
  ROOTS.forEach((id,i)=>{if(only>=0&&only!==i)return;const side=i?0:Math.PI,sgn=i?-1:1,c=put(l,id,0,side,{r:only<0?23:10,size:8,a0:side-Math.PI/2,a1:side+Math.PI/2});
    slotKids(c.p).forEach((q,j)=>{if(!q.p)return;const up1=j===0?1:-1,d=sgn*up1; // first parent fills the upper quadrant
      const k=par(q.p),deep=x=>x?dep.get(x.id)*3+weigh(x):0,fl=deep(k.find(z=>z.p.sex==='F')?.p)>deep(k.find(z=>z.p.sex!=='F')?.p),e0=side+d*2.5*DEG,e1=side+d*88*DEG,m=put(l,q.id,1,mid(l,q.p,1,e0,e1,fl),{a0:e0,a1:e1,kid:id});l.links.push({a:id,b:q.id,ev:q.ev,g:1,pts:elbow(c,m)});
      ancestors(l,m,fl)});});
  return l}

const dw=new Map();function dweigh(id,seen=new Set()){if(seen.has(id))return 0;seen.add(id);const k=byId.get(id).children.filter(c=>byId.has(c));const w=k.length?Math.max(1,d3.sum(k,c=>dweigh(c,seen))):1;dw.set(id,w);return w}
function descent(s){const l=newLayout(s),N=-Math.PI/2,S=Math.PI/2,rp=byId.get(root);weigh(rp);dw.clear();dweigh(root);
  const span=(w)=>Math.min(172,Math.max(50,w*20))*DEG/2,c=put(l,root,0,N,{r:0,size:9});
  const u=span(weigh(rp)),d=span(dw.get(root));c.a0=N-u;c.a1=N+u;c.fan=N;if(par(rp).length)ancestors(l,c,false);else slotKids(rp).forEach((q,i)=>l.ticks.push({of:root,who:q.miss,g:1,r:RAD[1]*s,th:N+(i?1:-1)*22*DEG}));
  const kids1=rp.children.length?15/(2*d/dw.get(root)):0,DR=[0];for(let g=1;g<RAD.length;g++)DR[g]=g<2?Math.max(RAD[1]*s,kids1):DR[g-1]+62*s;
  const go=(n,a0,a1)=>{const k=n.p.children.filter(i=>byId.has(i)&&!l.nodes.has(i)).sort((x,y)=>(byId.get(x).b?.y||9999)-(byId.get(y).b?.y||9999)),tot=d3.sum(k,i=>dw.get(i));if(n.g)n.leaf=!k.length;let a=a1;
    k.forEach(i=>{const b=a-(a1-a0)*dw.get(i)/tot,m=put(l,i,n.g+1,(a+b)/2,{r:DR[n.g+1],a0:b,a1:a,dn:true,fan:S});l.links.push({a:i,b:n.id,ev:evOf(i,n.id),g:m.g,pts:elbow(n,m)});a=b;if(RAD[m.g+1])go(m,m.a0,m.a1);else m.leaf=true})};
  go(c,S-d,S+d);
  [...l.nodes.values()].filter(n=>n.dn||n===c).forEach(n=>{let i=0;n.p.spouses.forEach(q=>{if(!byId.has(q)||l.nodes.has(q))return;i++;if(n===c)put(l,q,0,Math.PI,{r:8+i*13,size:4,rel:true});else{put(l,q,n.g,n.th,{r:n.r+3+i*8,size:2.8,rel:true});n.off=i*8}})});
  return l}

/* points a label or dot must keep inside the free area */
const twoW=n=>{const t=nm(n.p);return Math.max(tw(t.first),tw(t.last))};
function fit(){const m=narrow(),b=A.box(),F={l:b.l,r:b.r,t:m?b.t+92:14,b:m?b.b-26:b.b+4},make=mode==='rose'?rose:descent,obs=[...document.querySelectorAll('#cartouche,#views,#q,#lines,.view-tree .t-card,.view-tree .t-key,.view-tree .t-cap,.view-tree .t-loose:not([hidden])')].map(e=>{const r=e.getBoundingClientRect(),dx=e.id==='q'?b.r-r.right:e.classList.contains('t-card')||e.classList.contains('t-key')?b.r-r.right:0;return{hide:e.className&&/t-(card|key)|t-cap/.test(e.className),l:r.left+dx-8,r:r.right+dx+8,t:r.top-6,b:r.bottom+(e.classList.contains('t-loose')?28:6)}}).filter(o=>o.r-o.l>20);
  let l;const found=[];for(let q=0;q<105&&found.length<12;q++){const s=1.32-Math.floor(q/3)*.027;RAD=SETS[q%3];l=make(s);l.rad=RAD;const P=[];l.nodes.forEach(n=>{P.push([n.x,n.y]);if(n.g<=OUT&&(n.g>3||n.leaf)){const e=n.r+(n.off||0)+(n.leaf?20:10)+twoW(n);P.push(pol(e,n.th),pol((n.r+e)/2,n.th))}});l.ticks.forEach(t=>t.g<6&&P.push(pol(t.r+3,t.th)));
    P.push([-30,-24],[30,24]);const[x0,x1]=d3.extent(P,p=>p[0]),[y0,y1]=d3.extent(P,p=>p[1]);
    if(m&&mode==='rose'){l.cx=half?F.l+14:F.r-14}else l.cx=Math.max(F.l-x0,Math.min(F.r-x1,(F.l+F.r)/2));
    l.F=F;l.obs=obs;const y$=Math.max(F.t-y0,Math.min(F.b-y1,(F.t+F.b)/2)),clash=y=>!m&&P.some(p=>obs.some(o=>p[0]+l.cx>o.l&&p[0]+l.cx<o.r&&p[1]+y>o.t&&p[1]+y<o.b));l.cy=[y$,F.b-y1,(y$+F.b-y1)/2,F.t-y0].find(y=>!clash(y))??null;
    if(m&&mode==='rose'?(half?x1+l.cx>F.r:x0+l.cx<F.l)||y1-y0>F.b-F.t:x1-x0>F.r-F.l||y1-y0>F.b-F.t)continue;
    if(l.cy==null)continue;L=l;l.rings=[];const keepT=T;T=d3.zoomIdentity;const o=arrange().out;T=keepT;l.bad=(o.miss||[]).length*10+o.filter(d=>/^.\. ?/.test(d.lines[0])&&!/^.\. /.test(nm(d.n.p).first)).length;found.push(l);if(!l.bad)break}
  l=d3.least(found,x=>x.bad)||l;RAD=l.rad;l.cy??=(F.t+F.b)/2;
  if(mode==='rose'){const keepT=T;T=d3.zoomIdentity;L=l;l.rings=[];const g=arrange();T=keepT;[...l.nodes.values()].forEach(n=>relatives(l,n,g))}
  if(mode==='rose'&&!m)loose.forEach((id,i)=>{const n=put(l,id,0,0,{r:0,size:3,rel:true,loose:true});n.x=F.l+8+i*13-l.cx;n.y=innerHeight-98-L_H()-22-l.cy});
  return l}
const L_H=()=>document.querySelector('#lines').offsetHeight;

/* ---- how each person stands right now ---- */
function look(id){const n=L.nodes.get(id);if(!n||!A.shown(n.p))return null;if(proven&&!keep.has(id)&&n.g+(n.rel?1:0)<=cut)return null;const w=when(n.p);if(w==='unborn')return null;
  let o=w==='dead'?.3:1;if(path&&mode==='rose'&&!path.has(id))o*=n.rel?.4:.5;return{o,hollow:w==='guess',dead:w==='dead',n}}
const kd=()=>Math.min(1.9,Math.sqrt(T.k)),sc=(x,y)=>[T.applyX(L.cx+x),T.applyY(L.cy+y)];
const target=p=>{const s=look(p.id);if(!s)return null;if(s.n.over&&T.k<1.6)return null;const[x,y]=sc(s.n.x,s.n.y);if(L.obs.some(o=>o.hide&&x>o.l+4&&x<o.r-4&&y>o.t&&y<o.b))return null;return{x,y,r:s.n.size*kd()*(L.s<.6?.8:1),o:s.o,hollow:s.hollow}};

/* ---- labels: constant size on screen, dropped where they would touch ---- */
function arrange(){const k=T.k,F=L.F,grid=new Map(),out=[],C=7;const cell=(x,y)=>((x>>4)+500)*4096+((y>>4)+500);
  const free=(c,own,pad=5.8)=>{for(const[x,y]of c){if(k===1&&(x<F.l-6||x>F.r+6||y<F.t-14||y>F.b+4)||L.obs.some(o=>x>o.l&&x<o.r&&y>o.t&&y<o.b))return false;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of grid.get(cell(x+i*16,y+j*16))||[])if(q[3]!==own&&Math.hypot(q[0]-x,q[1]-y)<q[2]+pad)return false}return true};
  const take=(c,own,r=5.6)=>c.forEach(([x,y])=>{const g=cell(x,y);grid.has(g)||grid.set(g,[]);grid.get(g).push([x,y,r,own])});
  const[ox,oy]=sc(0,0),P=(r,t)=>[ox+r*Math.cos(t),oy+r*Math.sin(t)];
  const spoke=(r0,th,len,off)=>{const a=[],u=[-Math.sin(th),Math.cos(th)];for(let d=5;d<len+4;d+=C){const[x,y]=P(r0+Math.min(d,Math.max(5,len-5)),th);a.push([x+u[0]*off,y+u[1]*off])}return a};
  const arc=(r,th,len)=>{const a=[],h=len/2-4;for(let d=-h;d<=h+C-1;d+=C)a.push(P(r,th+Math.min(d,h)/r));return a};
  const all=[...L.nodes.values()].filter(n=>A.shown(n.p)&&!(proven&&cut>8&&!keep.has(n.id)));all.forEach(n=>!n.rel&&take([sc(n.x,n.y)],n.id,n.size*kd()-1.5));
  const radial=(n,lines)=>{const r0=n.r*k+n.size*kd()+5+(n.off||0)*k,left=Math.cos(n.th)<-1e-6;if(lines.length===1)return{c:spoke(r0,n.th,tw(lines[0]),0),d:{t:'r',r0,th:n.th,left,lines}};
    return{c:[...spoke(r0,n.th,tw(lines[0]),left?6.5:-6.5),...spoke(r0,n.th,tw(lines[1]),left?-6.5:6.5)],d:{t:'r',r0,th:n.th,left,lines}}};
  const arcs=(n,lines,sh=0,inn)=>{const r=n.r*k+(inn?-1:1)*(n.size*kd()+10),up=Math.sin(n.th)<0,th=n.th+sh/r;if(lines.length===1)return{c:arc(r,th,tw(lines[0])),d:{t:'a',r:[r],th,up,lines}};
    const rr=up?[r+13.5,r]:[r,r+13.5];return{c:[...arc(rr[0],n.th,tw(lines[0])),...arc(rr[1],n.th,tw(lines[1]))],d:{t:'a',r:rr,th:n.th,up,lines}}};
  const dir=all.filter(n=>!n.rel).sort((a,b)=>(path?path.has(b.id)-path.has(a.id):0)||a.g-b.g);
  const again=[],lay=(n,tight)=>{const far=mode==='rose'&&(n.g>OUT||n.g===OUT&&!n.leaf);if(n.g>OUT&&mode==='rose'&&k<1.6&&!path?.has(n.id))return;const t=nm(n.p),two=[t.first,t.last].filter(Boolean);
    if(!n.g){const c=sc(n.x,n.y),s=mode==='rose'?NICK[n.id]:t.full,w=tw(s)*1.15,rose=mode==='rose',sd=n.id===ROOTS[0]?-1:1;const x=rose?(narrow()?c[0]-sd*2+(sd>0?w/2-14:-8):sc(0,0)[0]+(sd<0?-31:20)*kd()):c[0]+15*kd(),y=rose?c[1]+8*kd()+17:c[1]+5,a=[];for(let i=0;i<=w;i+=C)a.push([(rose?x-w/2:x)+i,y-4]);take(a,n.id);out.push({id:n.id,n,t:'c',x,y,anchor:rose?'middle':'start',lines:[s]});return}
    const tries=n.g<4&&!n.leaf&&L.arcs?[arcs(n,[t.full]),arcs(n,two),radial(n,two),...[-14,14,-26,26].map(x=>arcs(n,[t.full],x)),arcs(n,[t.full],0,true),radial(n,[t.full]),radial(n,[t.first.split(' ')[0],t.last]),radial(n,[(t.first[0]||'')+'. '+t.last])]:[radial(n,two),radial(n,[t.full]),radial(n,[t.first.split(' ')[0],t.last]),radial(n,[(t.first[0]||'')+'. '+t.last])];
    const ok=(tight?tries:tries.slice(0,n.leaf?2:tries.length-3)).find(q=>free(q.c,n.id))||tight&&(tries.find(q=>free(q.c,n.id,3.4))||[radial(n,[(t.first[0]||'')+'.',t.last])].find(q=>free(q.c,n.id,2.5)));if(!ok&&!tight)again.push(n);else if(!ok&&far)return;else if(ok){take(ok.c,n.id);out.push({id:n.id,n,...ok.d})}else(out.miss=out.miss||[]).push(t.full)};
  dir.forEach(n=>lay(n,false));again.splice(0).forEach(n=>lay(n,true));
  const end=new Map(out.filter(d=>d.t==='r').map(d=>[d.id,(d.r0+d3.max(d.lines,tw)+7)/k]));G.tick.selectAll('path').attr('transform',t=>{const e=end.get(t.of),r=Math.max(t.r,t.leaf&&e||0),a=t.leaf?t.mid+t.sd*4.6/(r*k):t.th;t.at=[r,a];return`rotate(${a/DEG}) translate(${r}) scale(${1/k})`});
  G.hitTick.selectAll('circle').attr('r',7/k).attr('cx',t=>pol(...t.at)[0]).attr('cy',t=>pol(...t.at)[1]);
  all.forEach(n=>n.rel&&!(n.over&&k<1.6)&&take([sc(n.x,n.y)],n.id,n.size*kd()-1.4));
  L.rings.forEach(R=>{const w=tw(R.label)*1.02,r=R.r*k;let best=null;const base=R.at;for(let i=0;i<R.tries&&!best;i++){const th=base+(i%2?1:-1)*Math.ceil(i/2)*2.5*DEG;for(const dr of[0,9,-9]){const c=arc(r+dr,th,w);if((T.k>1||c.every(([x,y])=>x>F.l&&x<F.r))&&free(c,'')){best={c,th,r:r+dr};break}}}
    if(best){take(best.c,'');out.push({id:'ring'+R.g,ring:true,t:'a',r:[best.r],th:best.th,up:Math.sin(best.th)<0,lines:[R.label]})}});
  if(k>=2.2)all.filter(n=>n.rel&&!n.loose&&!(n.over&&k<1.6)).forEach(n=>{const[x,y]=sc(n.x,n.y);if(x<0||x>innerWidth||y<0||y>innerHeight)return;const t=nm(n.p),w=tw(t.full),left=Math.cos(n.th)<0,r0=n.r*k-n.size*kd()-4;if(r0<w)return;const c=spoke(r0-w,n.th,w,0);if(free(c,n.id)){take(c,n.id);out.push({id:n.id,n,t:'r',r0:r0-w,th:n.th,left,lines:[t.full],small:true})}});
  return{out,free,take}}
function place(){placed=arrange().out;drawLabels()}
let uid=0;function drawLabels(){const[ox,oy]=sc(0,0);
  G.lab.selectAll('g.l').data(placed,d=>d.id).join(e=>e.append('g')).attr('data-id',d=>d.n?d.id:null).attr('transform',d=>d.t==='c'?`translate(${d.x},${d.y})`:`translate(${ox},${oy})`+(d.t==='r'?` rotate(${d.th/DEG+(d.left?180:0)})`:''))
   .each(function(d){const g=d3.select(this);let h='';
    if(d.t==='c')h=`<text text-anchor="${d.anchor}">${esc(d.lines[0])}</text>`;
    else if(d.t==='r')d.lines.forEach((s,i)=>{const y=d.lines.length>1?(i?11.2:-3.2):4.2;h+=`<text x="${d.left?-d.r0:d.r0}" y="${y}" text-anchor="${d.left?'end':'start'}">${esc(s)}</text>`});
    else d.lines.forEach((s,i)=>{const r=d.r[i]+(d.up?-4.2:4.2),a=d.th-1.2,b=d.th+1.2,[x0,y0]=pol(r,d.up?a:b),[x1,y1]=pol(r,d.up?b:a),id='tp'+(uid++);h+=`<path id="${id}" fill="none" d="M${x0} ${y0}A${r} ${r} 0 0 ${d.up?1:0} ${x1} ${y1}"/><text text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(s)}</textPath></text>`});
    g.html(h)});styleLabels()}
function styleLabels(){G.lab.selectAll('g.l, g').attr('class',d=>{if(!d)return null;if(d.ring)return'l rl';const s=look(d.id);return'l'+(!d.n.g&&!d.n.rel?' hub':'')+(s?'':' gone')+(s&&s.dead?' dead':'')+(path?path.has(d.id)?' on':mode==='rose'?' dim':'':'')+(d.small?' small':'')+(state.hover===d.id?' hov':'')})}

/* ---- furniture and links ---- */
const RN=['','Parents','Grandparents','Great-grandparents'],DN=['','Children','Grandchildren','Great-grandchildren'];
function rings(){const gs=d3.groups([...L.nodes.values()].filter(n=>!n.rel&&n.g),n=>(n.dn?-1:1)*n.g);L.rings=gs.map(([g,ns])=>{const a=Math.abs(g),r=ns[0].r,nameOf=g>0?(RN[g]||ord(g-2)+(g>6&&mode==='rose'?' greats':' great-grandparents')):(DN[a]||ord(a-2)+' great-grandchildren');
    const full=mode==='rose'&&!narrow()&&a<6&&r<=Math.min(L.cy-L.F.t+20,L.F.b-L.cy+10)+2;let arcs=[];
    if(!full){const t=ns.map(n=>n.th).sort((x,y)=>x-y),pad=Math.max(16/r,5*DEG);if(mode==='descent'||narrow())arcs=[[g<0?0:mode==='descent'?-Math.PI:(half?-Math.PI/2:Math.PI/2),g<0?Math.PI:mode==='descent'?0:(half?Math.PI/2:Math.PI*1.5)]];else t.forEach(x=>{const z=arcs.at(-1);if(z&&x-pad<z[1]+45*DEG)z[1]=x+pad;else arcs.push([x-pad,x+pad])});if(mode==='rose'&&!narrow())arcs[0][0]-=11*DEG}
    return{g,r,label:nameOf,full,arcs,at:mode==='descent'?(g>0?-90*DEG:90*DEG):narrow()?(half?-80:-100)*DEG:full?-90*DEG:arcs[0][0]+7*DEG,tries:mode==='descent'||narrow()?70:full?145:12}})}
const arcD=(r,a,b)=>{const[x0,y0]=pol(r,a),[x1,y1]=pol(r,b);return`M${x0} ${y0}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${x1} ${y1}`};
function furniture(anim){const full=L.rings.filter(r=>r.full),bez=full.length?d3.max(full,r=>r.r):0;
  const g=G.base;g.attr('transform',`translate(${L.cx},${L.cy})`);let h='';
  if(mode==='rose'){const R3=RAD[3]*L.s;const only=narrow();[0,90,180,270].forEach(a=>{if(only&&a===(half?180:0))return;const w=9,b=RAD[1]*L.s-12;h+=`<g transform="rotate(${a})"><path class="pt a" d="M${R3} 0L${b} ${-w}V0Z"/><path class="pt b" d="M${R3} 0L${b} ${w}V0Z"/></g>`});
    if(!only)h+=`<circle class="hubring" r="${RAD[1]*L.s-16}"/>`}
  L.rings.forEach(r=>{h+=r.full?`<circle class="ring" r="${r.r}"/>`:r.arcs.map(a=>`<path class="ring" d="${arcD(r.r,...a)}"/>`).join('')});
  if(bez){h+=`<circle class="ring" r="${bez+4}"/>`;for(let i=0;i<360;i+=2.5){const n=i%30===0?9:i%10===0?6:3.5,[x0,y0]=pol(bez+4,i*DEG),[x1,y1]=pol(bez+4+n,i*DEG);h+=`<path class="deg${i%10?'':' m'}" d="M${x0} ${y0}L${x1} ${y1}"/>`}}
  g.html(h);if(anim&&!A.still)g.attr('opacity',0).transition().duration(700).attr('opacity',1);else g.interrupt().attr('opacity',1);
  G.tick.attr('transform',`translate(${L.cx},${L.cy})`).selectAll('path').data(L.ticks,t=>t.of+t.who).join('path').attr('d',t=>{const w=2.6;return`M-4 ${-w}H3V${w}H-4`});
  G.hitTick.attr('transform',`translate(${L.cx},${L.cy})`).selectAll('circle').data(L.ticks,t=>t.of+t.who).join('circle')
    .on('pointermove',(e,t)=>A.tip(e,`${t.who==='father'?'Father':'Mother'} of ${esc(byId.get(t.of).name)}<small>Not found yet</small>`)).on('pointerleave',()=>A.tip()).on('click',(e,t)=>A.select(t.of))}
const dOf=a=>'M'+a.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
function links(how,dur){const data=L.links.map(k=>({...k,key:k.a+'|'+k.b,at:k.pts.map(p=>[p[0]+L.cx,p[1]+L.cy])}));L.links=data;
  if(L.nodes.has(ROOTS[0])&&L.nodes.has(ROOTS[1])&&mode==='rose'){const[a,b]=ROOTS.map(i=>L.nodes.get(i));G.eng.attr('d',`M${a.x+L.cx} ${L.cy}H${b.x+L.cx}`).attr('display',null)}else G.eng.attr('display','none');
  const sel=G.link.selectAll('path').data(data,d=>d.key),gone=sel.exit().interrupt().attr('data-x',1);(A.still?gone:gone.transition().duration(250).attr('opacity',0)).remove();
  const en=sel.enter().append('path');en.each(function(d){this._p=null});
  const all=en.merge(sel).attr('data-ev',d=>d.ev).interrupt().attr('opacity',null);
  if(A.still||!how){all.each(function(d){this._p=d.at}).attr('d',d=>dOf(d.at));styleLinks();return}
  all.transition().duration(d=>how==='grow'?520:dur).delay(d=>how==='grow'?250+d.g*110:0).ease(d3.easeCubicInOut).attrTween('d',function(d){const from=this._p&&how!=='grow'?this._p:(()=>{const s=byId.has(d.a)&&how!=='grow'?A.dots.at(d.a):null,q=s?T.invert([s.x,s.y]):(d.at[0]);return d.at.map(()=>q)})(),I=d3.interpolateArray(from,d.at);return t=>{this._p=t===1?d.at:I(t).map(p=>[...p]);return dOf(this._p)}});
  if(how==='grow')all.attr('d',null);styleLinks()}
function styleLinks(){const on=(a,b)=>path&&path.pairs.has(a+'|'+b);G.link.selectAll('path:not([data-x])').attr('class',d=>{const a=look(d.a),b=look(d.b);return'lk '+d.ev+(a&&b?'':' gone')+(a&&b&&(a.dead||b.dead)?' dead':'')+(path?on(d.a,d.b)||on(d.b,d.a)?' on':mode==='rose'?' dim':'':'')+(state.hover&&(d.a===state.hover||d.b===state.hover)?' hov':'')});
  G.tick.selectAll('path').attr('class',t=>'tk'+(look(t.of)&&!(proven&&t.g<=cut)&&(state.year==null)?path?' dim':'':' gone'));
  G.hitTick.selectAll('circle').attr('display',t=>look(t.of)&&!proven&&state.year==null?null:'none');
  G.eng.classed('gone',!(L.nodes.has(ROOTS[1])&&look(ROOTS[0])&&look(ROOTS[1])));
  /* steps of the lit path that have no drawn link: brothers, sisters, partners, cousins */
  const extra=path&&path.ids.length>1?d3.pairs(path.ids).filter(([a,b])=>L.nodes.has(a)&&L.nodes.has(b)&&look(a)&&look(b)&&!L.links.some(k=>k.a===a&&k.b===b||k.a===b&&k.b===a)):[];
  G.extra.selectAll('path').data(extra,d=>d.join()).join('path').attr('d',([a,b])=>{a=L.nodes.get(a);b=L.nodes.get(b);return`M${a.x+L.cx} ${a.y+L.cy}L${b.x+L.cx} ${b.y+L.cy}`})}

/* ---- words on the page ---- */
const $=s=>el.querySelector(s);
function setPath(){const id=state.sel;if(!id){path=null;return}const k=kin(id);path=new Set(k.ids);path.ids=k.ids;path.pairs=new Set(d3.pairs(k.ids).map(p=>p.join('|')));path.text=k.text}
const looseText=()=>$('.t-loose').classList.toggle('gone',proven||state.year!=null||T.k!==1||T.x!==0);
function words(){const[n,m]=computeKeep(),who=mode==='rose'?'':` of ${nm(byId.get(root)).full}`,cap=$('.t-cap');
  $('.t-count').innerHTML=proven?`<b>${n} of ${m}</b> ancestors${esc(who)} stand on proven links alone. Parents of living people are taken as known.`:`${m} ancestors${esc(who)} on the chart.`;
  let h='';const id=state.sel||(mode==='descent'?root:null);
  if(id){const k=kin(id),ev=d3.rollup(d3.pairs(k.ids).map(([a,b])=>evOf(a,b)||evOf(b,a)).filter(Boolean),v=>v.length,x=>x),tot=d3.sum(ev.values());
    h=`<strong>${esc(byId.get(id).name)}</strong>${k.text?`<em>${esc(k.text)}</em>`:''}`;
    if(mode==='descent'){const a=up(root).size-1,d=down([root],()=>true).size-1;h+=`<span>${a} ancestor${a===1?'':'s'} above, ${d} descendant${d===1?'':'s'} below. Choose anyone to put them at the centre.</span>`}
    else if(tot)h+=`<span>${tot} link${tot===1?'':'s'} on the path: ${EVS.filter(e=>ev.get(e[0])).map(e=>ev.get(e[0])+' '+({'tree-claim':'tree claim'}[e[0]]||e[0])).join(', ')}.</span>`}
  cap.innerHTML=h;cap.hidden=!h;
  $('.t-small').textContent=mode==='rose'?'Brothers, sisters, cousins':'Husbands, wives, partners';$('.t-loose').hidden=mode!=='rose'||narrow()||!loose.length;looseText();$('.t-loose').textContent=`${loose.length} not yet joined to the tree`;$('.t-loose').style.bottom=98+L_H()+34+'px';
  el.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));el.querySelectorAll('[data-half]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.half===half));
  $('.t-half').hidden=mode!=='rose';$('[role=switch]').setAttribute('aria-checked',proven)}

/* ---- the one redraw. how: 'grow' on arrival, 'morph' between layouts, null for an instant change ---- */
let wide=null;function draw(how,dur=950){const wd=A.box().w>1150&&!narrow();if(wd!==wide){wide=wd;$('.t-key').open=wd}timers.forEach(clearTimeout);timers=[];cut=99;setPath();words();L=fit();rings();boxKey=[A.box().r,innerWidth,innerHeight].join();
  if(narrow()&&state.sel&&L.nodes.has(state.sel)){const n=L.nodes.get(state.sel),k=Math.max(T.k,1.5);T=d3.zoomIdentity.translate(innerWidth/2,112+(innerHeight*.38-112)*.62).scale(k).translate(-(L.cx+n.x),-(L.cy+n.y))}
  else if(T.k>1&&state.sel&&L.nodes.has(state.sel)){const n=L.nodes.get(state.sel),F=L.F,x=T.applyX(L.cx+n.x),y=T.applyY(L.cy+n.y),c=(v,a,b)=>Math.max(a,Math.min(b,v));T=d3.zoomIdentity.translate(T.x+c(x,F.l+120,F.r-120)-x,T.y+c(y,F.t+60,F.b-60)-y).scale(T.k)}
  svg.node().__zoom=T;G.world.attr('transform',T);furniture(how);links(how,dur);
  if(how&&!A.still){A.dots.move(target,how==='grow'?{}:{duration:dur,stagger:0,bow:0});[G.lab,G.tick].forEach(q=>q.interrupt().attr('opacity',0));const w=how==='grow'?1000:dur-120;timers.push(setTimeout(()=>{place();[G.lab,G.tick].forEach(q=>q.transition().duration(300).attr('opacity',1))},w))}
  else{A.dots.set(target);place();[G.lab,G.tick].forEach(q=>q.interrupt().attr('opacity',1))}}
function restyle(d=300){A.dots.move(target,{duration:d,stagger:0,bow:0});styleLinks();styleLabels()}
function setProven(on){timers.forEach(clearTimeout);timers=[];G.lab.interrupt().attr('opacity',1);proven=on;words();const top=9;if(A.still){cut=99;place();restyle();return}
  if(on){cut=0;for(let g=1;g<=top;g++)timers.push(setTimeout(()=>{cut=g;restyle(320);if(g===top)place()},g*190))}else{proven=true;cut=top;for(let g=top;g>=0;g--)timers.push(setTimeout(()=>{cut=g;if(!g){proven=false;place()}restyle(320)},(top-g)*70))}}
const bestRoot=()=>d3.greatest(PEOPLE.filter(p=>p.direct),p=>Math.min(up(p.id).size,down([p.id],()=>true).size))?.id||ROOTS[0];
function setMode(m){if(m===mode)return;mode=m;if(m==='descent')root=state.sel||root||bestRoot();T=d3.zoomIdentity;draw('morph',1100)}

A.register({id:'tree',label:'Tree',note:'Ancestors ring by ring, out from Sam and Madeline.',
  mount(e){el=e;el.innerHTML=`<svg aria-label="Family tree as a compass rose"></svg><div class="t-cap" aria-live="polite" hidden></div><p class="t-loose"></p>
   <div class="t-card"><div class="t-row"><div class="t-seg" role="group" aria-label="Layout"><button data-mode="rose">Rose</button><button data-mode="descent">Descent</button></div>
     <div class="t-seg t-half" role="group" aria-label="Whose side"><button data-half="0">Sam</button><button data-half="1">Madeline</button></div>
     <button class="t-sw" role="switch" aria-checked="false"><i></i>Only proven</button></div><p class="t-count" aria-live="polite"></p>
     <div class="t-zoom" role="group" aria-label="Zoom"><button data-z="1.5" aria-label="Zoom in">+</button><button data-z=".667" aria-label="Zoom out">−</button><button data-z="0">Reset view</button></div></div>
   <details class="t-key"><summary>How sure is each link?</summary><ul>${EVS.map(([k,t])=>`<li><svg width="34" height="8"><path class="lk ${k}" d="M0 4H34"/></svg>${t}</li>`).join('')}<li><svg width="34" height="12"><path class="tk" d="M13 3.4H20V8.6H13"/></svg>Parent not found yet</li><li><svg width="34" height="10"><circle cx="17" cy="5" r="2.8" fill="var(--ink-2)"/></svg><span class="t-small"></span></li><li><svg width="34" height="12"><circle cx="17" cy="6" r="4" fill="#fff" stroke="var(--ink-2)" stroke-width="1.8"/></svg>In a chosen year: dates not known</li></ul></details>`;
   svg=d3.select(el).select('svg');G.world=svg.append('g');['base','tick','link'].forEach(k=>G[k]=G.world.append('g').attr('class','g-'+k));G.eng=G.world.append('path').attr('class','eng');G.extra=G.world.append('g').attr('class','g-extra');G.hitTick=G.world.append('g').attr('class','g-hit');G.lab=svg.append('g').attr('class','g-lab');
   zoom=d3.zoom().scaleExtent([.7,9]).on('zoom',ev=>{T=ev.transform;G.world.attr('transform',T);A.dots.set(target);place();looseText()});svg.call(zoom).on('dblclick.zoom',null);
   G.lab.on('click',ev=>{const g=ev.target.closest('[data-id]');g&&A.select(g.dataset.id)}).on('pointerover',ev=>{const g=ev.target.closest('[data-id]');if(g){A.hover(g.dataset.id);A.tip(ev,byId.get(g.dataset.id))}}).on('pointerout',()=>{A.hover(null);A.tip()});
   el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.mode)setMode(b.dataset.mode);else if(b.dataset.half){half=+b.dataset.half;T=d3.zoomIdentity;draw('morph')}else if(b.role==='switch'||b.classList.contains('t-sw'))setProven(!proven);
    else if(b.dataset.z){const s=A.still?svg:svg.transition().duration(350);+b.dataset.z?s.call(zoom.scaleBy,+b.dataset.z):s.call(zoom.transform,d3.zoomIdentity)}});
   document.fonts.load(FONT).then(()=>{measured.clear();if(state.view==='tree')draw(null)})},
  enter(){if(state.sel&&narrow()&&up(ROOTS[1]).has(state.sel))half=1;if(state.sel&&mode==='descent')root=state.sel;draw('grow')},
  leave(){timers.forEach(clearTimeout);timers=[];svg.interrupt();G.link.selectAll('path').interrupt();A.tip()},
  year(){looseText();restyle(state.playing?200:300)},
  filter(){draw(null);restyle()},
  hover(){styleLinks();styleLabels()},
  select(id){if(mode==='descent'&&id&&id!==root){root=id;T=d3.zoomIdentity;draw('morph',1100);return}
    if(narrow()&&id&&mode==='rose'){const r=relation(id)||relation(byId.get(id).spouses.find(i=>byId.has(i)&&relation(i))||id);if(r)half=ROOTS.indexOf(r[0])}
    if(narrow()){if(!id)T=d3.zoomIdentity;draw('morph',700);return}
    const key=[A.box().r,innerWidth,innerHeight].join();if(key!==boxKey)draw('morph',700);else{setPath();words();place();restyle()}},
  resize(){draw(null)}});
/* read-only hook for checking the view from outside */
A.tree={kin,missing:()=>placed.miss||[],layout:()=>L,labels:()=>placed};
})();
