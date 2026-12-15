/* Shared parts. Screens live in screens/*.js and fill these lists. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const SL=[],KINDS={},TERMS={},DOC=[],ASK=[],QUIZ=[],CAP={},MISS=new Set();
/* add(id, menu group, menu name, title, one-line purpose, ()=>html, el=>start the widgets) */
const add=(id,g,n,t,sub,html,init)=>SL.push({id,g,n,t,sub,html,init});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* [[KEY]] or [[KEY|shown text]] becomes a coloured word with an explanation on hover, and a click opens the glossary */
const kwc=(k,t)=>{if(!TERMS[k]){MISS.add(k);return t||k}return`<span class="kw k-${TERMS[k].k}" data-t="${k}" tabindex="0" role="button">${t||TERMS[k].l||k}</span>`};
const fmt=s=>String(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,k,t)=>kwc(k,t));
/* boxes */
const docBox=(words,src)=>{MISS.docs=(MISS.docs||0)+1;return`<div class="doc"><b class="h">The doctor's exact words${src?` · ${src}`:''}</b>${[].concat(words).map(w=>`<div>${esc(w)}</div>`).join('')}</div>`};
const extra=h=>`<div class="note"><span class="tag">Extra, not in your slides</span> ${fmt(h)}</div>`;
const ask=h=>`<div class="note warn"><b>Check with the doctor.</b> ${fmt(h)}</div>`;
const life=h=>`<div class="exb"><h4>In real life</h4>${fmt(h)}</div>`;
const table=(head,rows,cls='')=>`<div class="tw"><table class="${cls}"><tr>${head.map(h=>`<th>${fmt(h)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
/* who does it: two or more coloured columns, for example hardware and OS */
const who=o=>`<div class="g2">${Object.entries(o).map(([k,h])=>`<div class="card kcard k-${k}"><span class="tag">${KINDS[k].n}</span><div style="margin-top:6px">${fmt(h)}</div></div>`).join('')}</div>`;

/* Step player. steps is a list, or a function that returns a list (for inputs that change).
   draw(step, i, all) changes the picture; step -1 is "before we start". */
function player(el,{steps,draw,next='Next step',speed=1300}){let L=[],i=-1,tm=0;
  el.innerHTML=`<div class="row ctl"><button class="btn pri" data-p="n">${next}</button><button class="btn" data-p="b">Back</button><button class="btn" data-p="p">Play</button><button class="btn" data-p="e">To the end</button><button class="btn" data-p="r">Start again</button><span class="mu sm" data-p="c"></span></div>`;
  const b=k=>$(`[data-p=${k}]`,el),stop=()=>{clearInterval(tm);tm=0;b('p').textContent='Play'};
  const show=()=>{b('n').disabled=b('e').disabled=i>=L.length-1;b('b').disabled=i<0;b('c').textContent=i<0?`${L.length} steps`:`Step ${i+1} of ${L.length}`;draw(L[i],i,L)};
  const to=n=>{i=Math.max(-1,Math.min(L.length-1,n));if(i>=L.length-1)stop();show()};
  b('n').onclick=()=>{stop();to(i+1)};b('b').onclick=()=>{stop();to(i-1)};b('e').onclick=()=>{stop();to(L.length-1)};b('r').onclick=()=>{stop();to(-1)};
  b('p').onclick=()=>{if(tm)return stop();if(i>=L.length-1)to(-1);b('p').textContent='Pause';to(i+1);tm=setInterval(()=>to(i+1),speed)};
  const load=()=>{stop();L=typeof steps==='function'?steps():steps;i=-1;show()};load();
  const p={load,to,stop,get i(){return i},get all(){return L}};const s=el.closest('.slide');s&&(s._players=s._players||[]).push(p);return p}

/* Clickable picture made of boxes and wires. Coordinates are in a w × h picture.
   nodes: {id:{x,y,w,h,k:kind,t:title,s:small text,v:value}}, links: {id:[fromNode,toNode] or an SVG path string}
   phone: {w,h,at:{id:[x,y,w,h]}} is a second, narrow layout (w about 340) for phones. Give it when w is over 360, or the text gets too small to read. */
function boxes(el,{w,h,nodes,links={},pick,phone,label='Diagram'}){
  const draw=(w,h,N,cls)=>{const mid=n=>[n.x+n.w/2,n.y+n.h/2],edge=(a,b)=>{const[ax,ay]=mid(a),[bx,by]=mid(b),dx=bx-ax,dy=by-ay,k=Math.min(dx?(a.w/2+2)/Math.abs(dx):9,dy?(a.h/2+2)/Math.abs(dy):9);return[ax+dx*k,ay+dy*k]};
    const path=l=>{if(typeof l==='string')return l;const a=N[l[0]],b=N[l[1]],[x1,y1]=edge(a,b),[x2,y2]=edge(b,a);return`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`};
    const id='a'+Math.random().toString(36).slice(2,8),mk=(c,x)=>`<marker id="${id}${x}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" style="fill:var(--${c})"/></marker>`;
    return`<svg class="bxs ${cls}" viewBox="0 0 ${w} ${h}" style="max-width:${Math.round(w*1.5)}px;--m:url(#${id}m);--mh:url(#${id}h)" role="group" aria-label="${label}"><defs>${mk('muted','m')}${mk('hot','h')}</defs>${Object.entries(links).map(([k,l])=>`<path class="lk" data-l="${k}" d="${path(l)}"/>`).join('')}${Object.entries(N).map(([k,n])=>{const cx=n.x+n.w/2,rows=1+!!n.s+(n.v!=null),y=n.y+n.h/2-(rows-1)*10+5;return`<g class="nd k-${n.k||''}" data-n="${k}" ${pick?'tabindex="0" role="button"':''}${n.tip?` data-tip="${n.tip}" tabindex="0"`:''}><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9"/><text class="nt" x="${cx}" y="${y}">${n.t}</text>${n.s?`<text class="ns" x="${cx}" y="${y+18}">${n.s}</text>`:''}${n.v!=null?`<text class="nv" x="${cx}" y="${y+(n.s?38:21)}">${n.v}</text>`:''}</g>`}).join('')}</svg>`};
  const small=phone&&Object.fromEntries(Object.entries(nodes).map(([k,n])=>{const[x,y,w,h]=phone.at[k];return[k,{...n,x,y,w,h}]}));
  el.innerHTML=`<div class="mwrap">${draw(w,h,nodes,phone?'big1':'')}${phone?draw(phone.w,phone.h,small,'small1'):''}</div>`;
  const api={light(ns=[],ls=[]){$$('.nd',el).forEach(x=>x.classList.toggle('lit',ns.includes(x.dataset.n)));$$('.lk',el).forEach(x=>x.classList.toggle('lit',ls.includes(x.dataset.l)))},
    set(k,v){$$(`[data-n="${k}"] .nv`,el).forEach(x=>x.textContent=v)},on(k){$$('.nd',el).forEach(x=>x.classList.toggle('on',x.dataset.n===k))}};
  if(pick)$$('.nd',el).forEach(x=>{const f=()=>{api.on(x.dataset.n);pick(x.dataset.n)};x.onclick=f;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
  return api}

/* buttons that switch one panel. items: [[name, html or el=>void], ...] */
function tabs(el,items,start=0){el.innerHTML=`<div class="row m" role="group">${items.map((x,i)=>`<button class="btn" data-i="${i}">${x[0]}</button>`).join('')}</div><div class="tabp"></div>`;
  const p=$('.tabp',el),go=i=>{$$('[data-i]',el).forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const c=items[i][1];if(typeof c==='function'){p.innerHTML='';c(p)}else p.innerHTML=fmt(c)};
  $$(':scope>.row>[data-i]',el).forEach(b=>b.onclick=()=>go(+b.dataset.i));go(start)}

/* quiz: [question, [answers], index of the right one, why, screen id to read again] */
function quiz(el,Q){const start=()=>{let a=0,c=0;el.innerHTML=`<div class="row m"><b class="qs"></b><button class="btn qr">Start again</button></div>`+Q.map((x,i)=>`<div class="card" style="margin:10px 0" data-q="${i}"><b>${i+1}. ${fmt(x[0])}</b>${x[1].map((o,j)=>`<button class="opt" data-o="${j}">${o}</button>`).join('')}<div class="ex"></div></div>`).join('');
  const s=()=>$('.qs',el).textContent=a?`${c} of ${a} right, ${Q.length-a} left`:`${Q.length} questions`;s();$('.qr',el).onclick=start;
  $$('[data-q]',el).forEach(d=>{const x=Q[d.dataset.q];$$('.opt',d).forEach(b=>b.onclick=()=>{if(d.dataset.done)return;d.dataset.done=1;a++;const g=+b.dataset.o===x[2];if(g)c++;b.classList.add(g?'r':'w');$$('.opt',d)[x[2]].classList.add('r');$('.ex',d).innerHTML=`<b>${g?'Right.':'Not this one.'}</b> ${fmt(x[3])}${x[4]?` <button class="ph-b" onclick="go('${x[4]}')">Read it again</button>`:''}`;s()})})};start()}

/* "which family is this?" game. items: [word, kind key, why] */
function sorter(el,kinds,items){let i=0,c=0;const ask=()=>{if(i>=items.length){el.innerHTML=`<div class="card"><p class="big">${c} of ${items.length} right</p><button class="btn pri">Play again</button></div>`;$('button',el).onclick=()=>{i=c=0;ask()};return}
  const x=items[i];el.innerHTML=`<div class="card"><div class="word">${x[0]}</div><div class="sortg">${kinds.map(k=>`<button class="k-${k}" data-k="${k}">${KINDS[k].n}</button>`).join('')}</div><div class="wy"></div></div>`;
  $$('.sortg button',el).forEach(b=>b.onclick=()=>{if($('.wy',el).innerHTML)return;const g=b.dataset.k===x[1];if(g)c++;$('.wy',el).innerHTML=`<p><b>${g?'Right.':`No, it is: ${KINDS[x[1]].n}.`}</b> ${fmt(x[2])}</p><button class="btn pri">Next word</button>`;$('.wy button',el).onclick=()=>{i++;ask()}})};ask()}

/* small number input with a label and limits. get() always returns a number inside the limits */
const num=(id,label,v,min,max)=>`<label class="nb">${label} <input type="number" id="${id}" value="${v}" min="${min}" max="${max}"></label>`;
const val=(el,id)=>{const n=$('#'+id,el),x=Math.round(+n.value),bad=n.value===''||x<+n.min||x>+n.max;n.setAttribute('aria-invalid',bad);return bad?Math.max(+n.min,Math.min(+n.max,x||0)):x};

const photoBar=id=>{const k=Object.keys(CAP).filter(x=>CAP[x][1]===id&&PH[x]);return k.length?`<div class="row m"><b class="sm">On the board:</b>${k.map(x=>`<button class="ph-b" onclick="openPh('${x}')">${esc(CAP[x][0])}</button>`).join('')}</div>`:''};
