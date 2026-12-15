/* These screens build themselves from the lists. A list that is empty gives no screen. */
add('words','Check yourself','All the words','All the words','Every term in one place. The colour is the family.',
()=>`<div class="ga">${Object.entries(KINDS).map(([k,v])=>`<div class="card kcard k-${k}"><div class="q">${v.n}</div><p>${v.d||''}</p><p class="sm mu">${v.q||''}</p></div>`).join('')}</div>
<div class="row m"><label>Find a word <input type="text" id="wq" placeholder="type here"></label></div>
<div class="tw"><table><tr><th>Word</th><th>Full name</th><th>Its job</th><th>Do not mix with</th><th>Where</th></tr>${Object.entries(TERMS).map(([k,t])=>`<tr class="wrd" id="w-${k}"><td>${kwc(k)}</td><td>${t.f}</td><td>${fmt(t.j)}${t.w?`<div class="sm"><b>Why:</b> ${t.w}</div>`:''}${t.e?`<div class="sm mu">${fmt(t.e)}</div>`:''}</td><td>${fmt(t.m||'')}</td><td class="sm">${t.s||''}</td></tr>`).join('')}</table></div>`,
el=>$('#wq',el).oninput=e=>{const q=e.target.value.toLowerCase();$$('.wrd',el).forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none')});
if(DOC.length)add('doctor','Check yourself',"The doctor's words","The doctor's exact words",'Copied word for word, with the source. Good to learn for the oral.',
()=>DOC.map(d=>`<h3>${esc(d.t)}</h3>${docBox(d.w,esc(d.src))}`).join(''));
if(QUIZ.length)add('quiz','Check yourself','Test yourself','Test yourself','Pick an answer. You see why at once.',()=>'<div id="qz"></div>',el=>quiz($('#qz',el),QUIZ));
if(Object.keys(CAP).length)add('photos','Check yourself','All the photos','All the photos','Press a photo to make it big.',
()=>`<div class="pgal">${Object.entries(CAP).filter(([k])=>PH[k]).map(([k,c])=>`<figure><img src="${PH[k]}" alt="${esc(c[0])}" loading="lazy" onclick="openPh('${k}')"><figcaption>${esc(c[0])}<div class="sm mu">${esc(c[2]||'No date on the photo')}</div><button class="ph-b" onclick="go('${c[1]}')">Open its screen</button></figcaption></figure>`).join('')}</div>`);
if(ASK.length)add('ask','Check yourself','Ask the doctor','Check these with the doctor','Places where the sources do not agree, or where a slide looks wrong.',
()=>ASK.map((a,i)=>`<div class="card" style="margin:10px 0"><b>${i+1}. ${fmt(a.q)}</b><p>${fmt(a.why)}</p><p class="sm mu">${esc(a.src)}</p></div>`).join(''));
