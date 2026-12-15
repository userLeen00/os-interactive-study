/* Small parts used by many OS screens. */

/* "Which one is it?" game with any list of answers.
   choices: ['Batch','RTOS',...]; items: [[question, index of right choice, why], ...] */
function pickGame(el,choices,items,title='Which one?'){let i=0,c=0;
  const ask=()=>{if(i>=items.length){el.innerHTML=`<div class="card"><p class="big">${c} of ${items.length} right</p><button class="btn pri">Play again</button></div>`;$('button',el).onclick=()=>{i=c=0;ask()};return}
    const x=items[i];el.innerHTML=`<div class="card"><div class="sm mu">${title} · ${i+1} of ${items.length}</div><p class="big" style="margin:8px 0 12px">${fmt(x[0])}</p><div class="pick">${choices.map((o,j)=>`<button class="btn" data-j="${j}">${o}</button>`).join('')}</div><div class="wy"></div></div>`;
    $$('.pick button',el).forEach(b=>b.onclick=()=>{if($('.wy',el).innerHTML)return;const g=+b.dataset.j===x[1];if(g)c++;b.classList.add(g?'okb':'nob');$$('.pick button',el)[x[1]].classList.add('okb');
      $('.wy',el).innerHTML=`<p><b>${g?'Right.':`No, it is: ${choices[x[1]]}.`}</b> ${fmt(x[2])}</p><button class="btn pri">Next</button>`;$('.wy button',el).onclick=()=>{i++;ask()}})};ask()}

/* The two columns for one step: what the hardware does and what the OS does. Empty side says "nothing". */
const hwos=(hw,os)=>who({hw:hw||'<span class="mu">No special hardware step. The CPU just runs the code.</span>',os:os||'<span class="mu">Nothing. No OS code runs in this step.</span>'});

/* Restaurant line used across the page */
const rest=h=>`<div class="rest"><b>In the restaurant:</b> ${fmt(h)}</div>`;

/* "coming in the next part" chip, for screens that are not built yet */
const soon=t=>`<span class="soon">${t} · next part</span>`;
