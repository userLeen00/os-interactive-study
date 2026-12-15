/* frame: menu, photos, tooltip, theme */
let last=null,cur=null;const done=new Set();
function openPh(k){last=document.activeElement;const b=$('#lb');$('img',b).src=PH[k];$('img',b).alt=CAP[k][0];$('p',b).textContent=CAP[k][0]+'  ·  '+(CAP[k][2]||'No date on the photo');b.classList.add('on');$('button',b).focus()}
function closePh(){$('#lb').classList.remove('on');last&&last.focus&&last.focus()}
const menu=o=>{document.body.classList.toggle('menu',o);$('#mb').setAttribute('aria-expanded',o)};
function go(id){const i=SL.findIndex(s=>s.id===id);if(i<0)return;const s=SL[i],el=$('#s-'+id);
  if(cur&&cur!==id)($('#s-'+cur)._players||[]).forEach(p=>p.stop());
  $$('.slide').forEach(x=>x.classList.toggle('on',x===el));
  if(!el.dataset.r){el.dataset.r=1;el.innerHTML=`<h2 class="t">${s.t}</h2><p class="sub">${fmt(s.sub)}</p>${fmt(s.html())}${photoBar(id)}`;s.init&&s.init(el)}
  cur=id;done.add(id);$$('#nav button').forEach(b=>{b.classList.toggle('on',b.dataset.s===id);b.classList.toggle('seen',done.has(b.dataset.s)&&b.dataset.s!==id)});
  $('#pos').textContent=`${i+1} / ${SL.length}`;$('#pv').disabled=!i;$('#nx').disabled=i===SL.length-1;scrollTo(0,0);try{history.replaceState(null,'','#'+id)}catch(e){}hideTip()}
const step=d=>{const s=SL[SL.findIndex(s=>s.id===cur)+d];s&&go(s.id)};
function goTerm(k){go('words');const r=document.getElementById('w-'+k);if(r){$$('.wrd').forEach(x=>x.classList.toggle('on',x===r));r.scrollIntoView({block:'center'})}}
const tip=$('#tip');function hideTip(){tip.classList.remove('on')}
const TIPSEL='.kw[data-t],[data-tip]';
function tipHtml(t){if(t.dataset.tip){const x=TIPS[t.dataset.tip];return x&&`<b>${x[0]}</b><br>${x[1]}<br><br><b>Why we need it:</b> ${x[2]}<br><i>${x[3]}</i>${t.dataset.now?`<br><br>${esc(t.dataset.now)}`:''}`}
  const d=TERMS[t.dataset.t];return d&&`<b>${t.dataset.t}</b> = ${d.f}<br><i>${KINDS[d.k].n}</i><br>${d.j}${d.w?`<br><br><b>Why we need it:</b> ${d.w}`:''}`}
function showTip(t,x,y){const h=tipHtml(t);if(!h)return hideTip();tip.innerHTML=h;tip.classList.add('on');const r=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x+14))+'px';tip.style.top=(y+18+r.height>innerHeight-50?Math.max(6,y-r.height-12):y+18)+'px'}
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest(TIPSEL);t?showTip(t,e.clientX,e.clientY):hideTip()});
document.addEventListener('focusin',e=>{if(e.target.matches(TIPSEL)){const r=e.target.getBoundingClientRect();showTip(e.target,r.left,r.bottom)}else hideTip()});
document.addEventListener('click',e=>{const t=e.target.closest(TIPSEL);if(!t)return;if(t.dataset.t)return goTerm(t.dataset.t);const r=t.getBoundingClientRect();setTimeout(()=>{const n=t.isConnected?t:document.activeElement;if(n&&n.isConnected)showTip(t,r.left,r.bottom)},0)});
addEventListener('scroll',()=>hideTip(),{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);return closePh()}if($('#lb').classList.contains('on')||e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target;if(t.matches('.kw')&&e.key==='Enter')return goTerm(t.dataset.t);if(t.matches('input,textarea,select'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
const th=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('course-theme',t)}catch(e){}};{let t=null;try{t=localStorage.getItem('course-theme')}catch(e){}th(t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))}
$('#th').onclick=()=>th(document.documentElement.dataset.theme==='dark'?'light':'dark');
/* one colour for each kind: blue purple orange green pink grey */
document.head.insertAdjacentHTML('beforeend','<style>'+Object.entries(KINDS).map(([k,v])=>`.k-${k}{--c:var(--${v.c});--cs:var(--${v.c}-s)}`).join('')+'</style>');
{let g='',h='';for(const s of SL){if(s.g!==g){g=s.g;h+=`<h2>${g}</h2>`}h+=`<button data-s="${s.id}">${s.n}</button>`}$('#nav').innerHTML=h}
$('main').innerHTML=SL.map(s=>`<section class="slide" id="s-${s.id}"></section>`).join('');
$('#mb').onclick=()=>menu(!document.body.classList.contains('menu'));$$('#nav button').forEach(b=>b.onclick=()=>{menu(false);go(b.dataset.s)});$('#pv').onclick=()=>step(-1);$('#nx').onclick=()=>step(1);
$('#lb').onclick=e=>{if(e.target.tagName!=='IMG')closePh()};
/* called by scripts/check.js after every screen was opened */
function selfCheck(){const o=[],ids=new Set(SL.map(s=>s.id));if(ids.size!==SL.length)o.push('two screens have the same id');
  MISS.forEach(k=>o.push(`[[${k}]] is used but not in TERMS`));
  for(const k in TERMS)if(!KINDS[TERMS[k].k])o.push(`TERMS.${k}: unknown kind ${TERMS[k].k}`);
  for(const k in PH)if(!CAP[k])o.push(`photo ${k} has no caption (CAP)`);
  for(const k in CAP){if(!PH[k])o.push(`caption for a photo that is not there: ${k}`);if(!ids.has(CAP[k][1]))o.push(`photo ${k} points to screen ${CAP[k][1]}, which does not exist`)}
  QUIZ.forEach((q,i)=>{if(!q[1][q[2]]||!q[3])o.push(`quiz ${i+1}: bad answer number or no reason`);if(q[4]&&!ids.has(q[4]))o.push(`quiz ${i+1}: screen ${q[4]} does not exist`)});
  if(QUIZ.length>5&&new Set(QUIZ.map(q=>q[2])).size<3)o.push('quiz: the right answer is almost always in the same place');
  DOC.forEach((d,i)=>{if(!d.src)o.push(`DOC ${i+1} has no source`)});ASK.forEach((d,i)=>{if(!d.src)o.push(`ASK ${i+1} has no source`)});
  $$('[onclick]').forEach(b=>{const m=b.getAttribute('onclick').match(/^go\('([^']+)'\)/);if(m&&!ids.has(m[1]))o.push(`a button opens ${m[1]}, which does not exist`)});return[...new Set(o)]}
go(SL.some(s=>'#'+s.id===location.hash)?location.hash.slice(1):SL[0].id);
