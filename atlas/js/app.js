/* Shell: state, the persistent dot layer, year scrubber, person panel, search, view router. See atlas/README.md. */
(function(){
const D=window.ATLAS,byId=new Map(D.people.map(p=>[p.id,p])),$=s=>document.querySelector(s);
const LINES={kuhns:'Kuhns',mobley:'Mobley',rohn:'Rohn & Stanfa',clark:'Clark & Derhake'};
const color=l=>getComputedStyle(document.documentElement).getPropertyValue('--'+(l.line||l)).trim();
const COL=Object.fromEntries(Object.keys(LINES).map(k=>[k,color(k)]));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const years=D.people.flatMap(p=>[p.b&&p.b.y,p.d&&p.d.y]).filter(Boolean),Y0=Math.floor(d3.min(years)/10)*10,Y1=Math.max(d3.max(years),2020);
const state={view:null,year:null,playing:false,sel:null,hover:null,lines:new Set(Object.keys(LINES))};
const views=new Map(),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const life=p=>p.living?'Living':(p.b||p.d)?`${p.b?(p.b.approx?'c. ':'')+p.b.y:'?'}–${p.d?(p.d.approx?'c. ':'')+p.d.y:'?'}`:'Dates not found';
/* where p stands in a given year: unborn | alive | dead | unknown. A missing death date counts as alive until 90. */
function status(p,y=state.year){if(p.living||!p.b)return'unknown';if(y==null)return'alive';if(y<p.b.y)return'unborn';const end=p.d?p.d.y:p.b.y+90;return y>end?'dead':'alive'}
const shown=p=>state.lines.has(p.line);

/* ---- dots: one SVG group per person, alive for the whole session, animated between view layouts ---- */
const dots=(()=>{
  const svg=d3.select('#dots'),N=new Map();let timer=null;
  const g=svg.selectAll('g').data(D.people,p=>p.id).join('g').attr('data-id',p=>p.id);
  g.append('circle').attr('class','hit');g.append('circle').attr('class','halo');g.append('circle').attr('class','pip');
  g.each(function(p){const e=this.children;N.set(p.id,{p,el:this,hit:e[0],halo:e[1],pip:e[2],x:innerWidth/2,y:innerHeight/2,r:0,o:0,t:null})});
  function paint(n){const v=n.o>.02&&n.r>.2;n.el.style.display=v?'':'none';if(!v)return;
    n.el.setAttribute('transform',`translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`);n.el.style.opacity=n.o;
    n.hit.setAttribute('r',Math.max(n.r+3,9));n.halo.setAttribute('r',n.r+4);n.pip.setAttribute('r',n.r);
    n.pip.setAttribute('fill',n.hollow?'#fff':COL[n.p.line]);n.pip.setAttribute('stroke',n.hollow?COL[n.p.line]:'#fff');n.pip.setAttribute('stroke-width',n.hollow?2:1.5);
    n.el.style.pointerEvents=n.o<.12?'none':'auto'}
  function step(){const now=performance.now();let busy=false;
    N.forEach(n=>{const t=n.t;if(!t)return;const k=(now-t.at)/t.dur;if(k<0){busy=true;return}
      const e=k>=1?1:d3.easeCubicInOut(k),b=k>=1?0:Math.sin(Math.PI*e)*t.bow,dx=t.to.x-t.from.x,dy=t.to.y-t.from.y;
      n.x=t.from.x+dx*e-dy*b;n.y=t.from.y+dy*e+dx*b;n.r=t.from.r+(t.to.r-t.from.r)*e;n.o=t.from.o+(t.to.o-t.from.o)*e;n.hollow=t.to.hollow;
      paint(n);if(k>=1)n.t=null;else busy=true});
    if(!busy){timer.stop();timer=null}}
  const norm=v=>v?{x:v.x,y:v.y,r:v.r??5,o:v.o??1,hollow:!!v.hollow}:null;
  /* target(p) -> {x,y,r,o,hollow} in viewport px, or null to hide. Animated. */
  function move(target,{duration=900,stagger=350,bow=.12}={}){if(still)return set(target);const now=performance.now();
    N.forEach(n=>{let to=norm(target(n.p));if(!to)to={x:n.x,y:n.y,r:n.r,o:0,hollow:n.hollow};else if(n.o<.03){n.x=to.x;n.y=to.y;n.r=0}
      const far=Math.hypot(to.x-n.x,to.y-n.y)>40;
      n.t={from:{x:n.x,y:n.y,r:n.r,o:n.o},to,at:now+(far?Math.random()*stagger:0),dur:Math.max(duration,1),bow:far?bow*(n.p.id.length%2?1:-1):0}});
    timer=timer||d3.timer(step)}
  /* Immediate; use while panning/zooming. A flight in progress is re-aimed instead of cut short. */
  function set(target){N.forEach(n=>{const to=norm(target(n.p));if(n.t){n.t.to=to||{...n.t.to,o:0};return}if(!to){n.o=0;paint(n);return}Object.assign(n,to);paint(n)})}
  const classed=()=>N.forEach((n,id)=>{const s=id===state.sel,h=id===state.hover;n.el.setAttribute('class',(s?'sel ':'')+(h?'hov':''));if(s)n.el.parentNode.appendChild(n.el)});
  const at=id=>{const n=N.get(id);return n&&n.o>.05?{x:n.x,y:n.y,r:n.r}:null};
  g.on('pointerenter',(e,p)=>{hover(p.id);tip(e,p)}).on('pointermove',(e,p)=>tip(e,p)).on('pointerleave',()=>{hover(null);tip()})
   .on('click',(e,p)=>{e.stopPropagation();select(p.id)})
   .on('wheel',e=>{e.preventDefault();const v=$('#stage .view.on svg, #stage .view.on canvas');v&&v.dispatchEvent(new WheelEvent('wheel',e))},{passive:false});
  return{move,set,classed,at,busy:()=>!!timer}})();

const T=$('#tip');
/* tip(event, person) | tip(event, html string) | tip() hides */
function tip(e,p){if(!e){T.hidden=true;return}T.innerHTML=typeof p==='string'?p:`${esc(p.name)}<small>${life(p)}</small>`;T.hidden=false;
  const w=T.offsetWidth,h=T.offsetHeight;T.style.left=Math.min(e.clientX+14,innerWidth-w-8)+'px';T.style.top=(e.clientY+18+h>innerHeight?e.clientY-h-12:e.clientY+18)+'px'}
const call=(m,...a)=>{const v=views.get(state.view);v&&v[m]&&v[m](...a)};
function hover(id){if(state.hover===id)return;state.hover=id;dots.classed();call('hover',id)}

/* usable rectangle not covered by header, legend, panel or time bar */
function box(){const m=innerWidth<=820,p=state.sel&&!m?380:0;return{l:m?8:20,t:m?112:150,r:innerWidth-p-20,b:innerHeight-80-14,get w(){return this.r-this.l},get h(){return this.b-this.t}}}

function setYear(y,{quiet}={}){y=y==null?null:Math.max(Y0,Math.min(Y1,Math.round(y)));if(y===state.year)return;state.year=y;drawYear();if(!quiet)call('year',y)}
function drawYear(){const o=$('#year');o.className=state.year==null?'none':'';o.textContent=state.year??'All years';$('#all').setAttribute('aria-pressed',state.year==null);if(state.year!=null)$('#yr').value=state.year;$('#yr').setAttribute('aria-valuetext',state.year??'All years');
  const x=hx(state.year??Y0);d3.select('#hist .cur').attr('x1',x).attr('x2',x).style('display',state.year==null?'none':null)}
let hx;function drawHist(){const s=d3.select('#hist'),w=$('#scrub').clientWidth,h=62,base=44;s.selectAll('*').remove();hx=d3.scaleLinear([Y0,Y1],[0,w]);
  const ys=d3.range(Y0,Y1+1),rows=ys.map(y=>{const r={y};Object.keys(LINES).forEach(k=>r[k]=0);D.people.forEach(p=>{if(shown(p)&&p.b&&status(p,y)==='alive')r[p.line]++});return r});
  const st=d3.stack().keys(Object.keys(LINES))(rows),yy=d3.scaleLinear([0,d3.max(st[3],d=>d[1])||1],[base,4]);
  s.selectAll('path').data(st).join('path').attr('fill',d=>COL[d.key]).attr('stroke','#f8fbfc').attr('stroke-width',1).attr('d',d3.area().x(d=>hx(d.data.y)).y0(d=>yy(d[0])).y1(d=>yy(d[1])).curve(d3.curveStep));
  const step=w<330?100:w<620?50:20;d3.range(Math.ceil(Y0/step)*step,Y1,step).forEach(y=>s.append('text').attr('class','tick').attr('x',hx(y)).attr('y',58).attr('text-anchor','middle').text(y));
  s.append('line').attr('class','cur').attr('y1',0).attr('y2',base+3);drawYear()}
const ICON={play:'<svg viewBox="0 0 16 16"><path d="M3 1l12 7-12 7z"/></svg>',pause:'<svg viewBox="0 0 16 16"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg>'};
let playT=null;function play(on){state.playing=on;$('#play').innerHTML=ICON[on?'pause':'play'];$('#play').setAttribute('aria-label',on?'Pause':'Play through the years');if(playT){playT.stop();playT=null}
  if(on){if(state.year==null||state.year>=Y1)setYear(Y0);playT=d3.interval(()=>{if(state.year>=Y1)play(false);else setYear(state.year+1)},130)}call('play',on)}

function select(id){id=id&&byId.has(id)?id:null;const was=state.sel;state.sel=id;document.body.classList.toggle('panel',!!id);panel();dots.classed();hash();call('select',id,was)}
const srcLi=s=>{const x=D.sources[s];if(!x)return'';const c={primary:'original record',published:'published work',oral:'word of mouth, secondary'}[x.cls]||'index, transcription or user-contributed';
  return`<li>${esc(x.t)}<br><em>${c}</em> ${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noreferrer">Open source</a>`:''}${x.file?`<a href="${esc(x.file)}" target="_blank">Saved copy</a>`:''}</li>`};
const EV={proven:'proven',likely:'likely','tree-claim':'family tree claim',weak:'weak',oral:'word of mouth'};
function panel(){const P=$('#panel'),p=byId.get(state.sel);P.hidden=!p;if(!p)return;
  const k=(i,x)=>`<button data-id="${i}">${esc(byId.get(i).name)}</button>${x?` <small>${x}</small>`:''}`,kin=(t,a)=>a.length?`<dt>${t}</dt><dd>${a.join('<br>')}</dd>`:'';
  P.innerHTML=`<button class="x" aria-label="Close">×</button><h2>${esc(p.name)}</h2><p class="life">${p.living?'Living. Details kept private.':esc([p.b&&'born '+p.b.text,p.d&&'died '+p.d.text].filter(Boolean).join(', ')||'Dates not found')}</p>
  <span class="ln"><i style="background:${COL[p.line]}"></i>${LINES[p.line]}${p.direct?', direct ancestor':''}</span>
  ${p.photos.length?`<div class="pics">${p.photos.map(m=>`<button data-img="${esc(m.file)}" data-src="${esc(m.src||'')}"><img loading="lazy" src="${esc(m.thumb)}" alt="${({grave:'Gravestone: ',portrait:'Portrait: ',clipping:'Newspaper clipping: ',record:'Record: ',census:'Census page: '})[m.type]||'Photograph: '}${esc(p.name)}"></button>`).join('')}</div>`:''}
  ${p.hinge?`<p class="warn">Reached through an unproven link: ${esc(byId.get(p.hinge.parent).name)} as parent of ${esc(byId.get(p.hinge.child).name)} is ${p.hinge.ev==='weak'?'a weak link':'only a family tree claim'}.</p>`:''}
  ${(p.conflicts||[]).map(c=>`<p class="warn">Sources disagree. ${esc(c)}</p>`).join('')}
  ${p.events.length?`<h3>Where and when</h3><ol class="ev">${p.events.map(e=>`<li><b>${esc({birth:'Born',death:'Died',burial:'Buried',marriage:'Married',residence:'Living here',immigration:'Landed'}[e.type])}${e.type==='burial'?'':', '+esc(e.type==='birth'||e.type==='death'?e.text:e.y)}</b><span>${esc(D.places[e.place].name)}${e.type==='residence'||e.type==='immigration'?'. '+esc(e.text):''}</span></li>`).join('')}</ol>`:''}
  ${p.grave?`<p><a href="${esc(p.grave.url)}" target="_blank" rel="noreferrer" style="color:var(--mag)">Grave at ${esc(D.cemeteries[p.grave.cem].name)}</a>${p.grave.plot?'<br><small>'+esc(p.grave.plot)+'</small>':''}</p>`:''}
  <h3>Family</h3><dl class="kin">${kin('Parents',p.parents.map(q=>k(q.id,EV[q.ev]||q.ev)))}${kin('Partner',p.spouses.map(i=>k(i)))}${kin('Children',p.children.map(i=>k(i)))}</dl>
  ${p.notes?`<h3>Research notes</h3><p class="notes">${esc(p.notes)}</p>`:''}
  ${p.src.length?`<h3>Sources</h3><ul class="src">${[...new Set(p.src)].map(srcLi).join('')}</ul>`:p.living?'':'<h3>Sources</h3><p class="notes">No source attached yet.</p>'}`;P.scrollTop=0}

function setLines(l){state.lines.has(l)&&state.lines.size>1?state.lines.delete(l):state.lines.add(l);drawLines();drawHist();call('filter')}
function drawLines(){$('#lines').innerHTML=Object.entries(LINES).map(([k,v])=>`<button data-l="${k}" aria-pressed="${state.lines.has(k)}"><i style="background:${COL[k]}"></i>${v}</button>`).join('')}
const hash=()=>history.replaceState(null,'','#'+state.view+(state.sel?'/'+state.sel:''));
/* go('map') switches views; the dots fly from wherever they are to the new layout. */
function go(id,at){const v=views.get(id);if(!v||state.view===id)return;const old=state.view&&views.get(state.view);
  if(old){old.leave&&old.leave();old.el.classList.replace('on','off');setTimeout(()=>old.el.classList.remove('off'),560)}
  state.view=id;if(!v.ready){v.mount(v.el);v.ready=true}v.el.classList.remove('off');v.el.classList.add('on');
  document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===id));$('#viewnote').textContent=v.note||'';hash();v.enter&&v.enter(at)}
function register(v){v.el=document.createElement('section');v.el.className='view view-'+v.id;v.el.setAttribute('aria-label',v.label);$('#stage').appendChild(v.el);views.set(v.id,v)}

function start(){
  $('#views').innerHTML=[...views.values()].map(v=>`<button data-v="${v.id}" aria-pressed="false">${v.label}</button>`).join('');
  $('#views').onclick=e=>e.target.dataset.v&&go(e.target.dataset.v);$('#lines').onclick=e=>{const b=e.target.closest('[data-l]');b&&setLines(b.dataset.l)};
  const yr=$('#yr');yr.min=Y0;yr.max=Y1;yr.value=Y0;yr.oninput=()=>{play(false);setYear(+yr.value)};$('#all').onclick=()=>{play(false);setYear(null)};$('#play').onclick=()=>play(!state.playing);
  $('#panel').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.className==='x')select(null);else if(b.dataset.id)select(b.dataset.id);else if(b.dataset.img){const x=D.sources[b.dataset.src];$('#lightbox').innerHTML=`<figure><img src="${esc(b.dataset.img)}" alt="${esc(x?x.t:b.firstChild.alt)}"><figcaption>${x?esc(x.t):esc(b.firstChild.alt)} <a href="${esc(b.dataset.img)}" target="_blank">Full size</a>${x&&x.url?` <a href="${esc(x.url)}" target="_blank" rel="noreferrer">Open source</a>`:''}</figcaption></figure>`;$('#lightbox').hidden=false}};
  $('#lightbox').onclick=()=>$('#lightbox').hidden=true;
  const q=$('#q'),h=$('#hits'),fold=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  q.oninput=()=>{const w=fold(q.value).split(/\s+/).filter(Boolean),r=w.length?D.people.filter(p=>w.every(t=>fold(p.name).includes(t))).sort((a,b)=>b.direct-a.direct).slice(0,12):[];h.hidden=!w.length;h.innerHTML=r.length?r.map(p=>`<li><button data-id="${p.id}">${esc(p.name)}<small>${life(p)}</small></button></li>`).join(''):'<li style="padding:6px 12px">No one by that name</li>'};
  q.onkeydown=e=>{if(e.key==='Enter')h.querySelector('button')?.click()};h.onclick=e=>{const b=e.target.closest('button');if(b){select(b.dataset.id);h.hidden=true;q.value=''}};
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#lightbox').hidden)$('#lightbox').hidden=true;else if(!h.hidden)h.hidden=true;else select(null)}else if(e.key===' '&&e.target===document.body){e.preventDefault();play(!state.playing)}});
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{drawHist();call('resize')},120)});
  play(false);drawLines();drawHist();const[v,s]=location.hash.slice(1).split('/');if(byId.has(s)){state.sel=s;document.body.classList.add('panel');panel()}
  go(views.has(v)?v:views.keys().next().value);dots.classed()}
window.Atlas={D,byId,state,LINES,COL,Y0,Y1,still,register,start,go,select,hover,setYear,play,status,shown,life,box,dots,tip,esc}})();
