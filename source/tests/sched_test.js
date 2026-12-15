/* Run: cat screens/05_sched_engine.js tests/sched_test.js > t.js && osascript -l JavaScript t.js */
(()=>{const bad=[];for(const[n,p,al,o,w,ta,src]of SOLVED){const r=schedule(PS(p),al,o);const ok=(w===null||Math.abs(r.aw-w)<1e-9)&&(ta===null||Math.abs(r.at-ta)<1e-9);if(!ok)bad.push(`${src} ${n}: waiting ${r.aw} (want ${w}), turnaround ${r.at} (want ${ta}) ${JSON.stringify(r.g)}`)}
// notebook response times: no preemption 4, preemptive 0.5
const r1=schedule(PS('0,7 2,4 4,1 5,4'),'SJF'),r2=schedule(PS('0,7 2,4 4,1 5,4'),'SRTF');if(r1.ar!==4||r2.ar!==0.5)bad.push('response '+r1.ar+' '+r2.ar);
// RR q20 notebook gantt ends: 20 37 57 77 97 117 121 134 162
const g=schedule(PS('0,53 0,17 0,68 0,24'),'RR',{q:20}).g.map(x=>x.e).join(' ');if(g!=='20 37 57 77 97 117 121 134 154 162')bad.push('rr20 '+g);
let k=0;for(let i=0;i<400;i++){const p=[...Array(1+Math.random()*5|0)].map((_,j)=>({n:'P'+(j+1),a:Math.random()*9|0,b:1+Math.random()*8|0,pr:Math.random()*4|0}));const W={};for(const al of['FCFS','SJF','SRTF','PRI','PRIP','RR','MLFQ']){const r=schedule(p,al,{q:1+i%4,qs:[1+i%3,2+i%4]});k++;W[al]=r.aw;const work=r.g.filter(x=>x.n).reduce((s,x)=>s+x.e-x.s,0);if(work!==p.reduce((s,x)=>s+x.b,0)||r.r.some(x=>!(x.w>=0)||!(x.rt>=0)||x.rt>x.w))bad.push('random '+al+JSON.stringify(p))}if(Object.values(W).some(x=>x<W.SRTF-1e-9))bad.push('SRTF not best '+JSON.stringify(p))}
// MLFQ with one job longer than both quantums ends in the FCFS queue
const m=schedule(PS('0,30'),'MLFQ',{qs:[8,16]});if(m.r[0].c!==30||!m.log.some(l=>l.ev.join().includes('down to queue 2')))bad.push('mlfq single');
return(bad.join('\n')||'OK: all scheduling examples and random cases right')+` (${SOLVED.length} + ${k})`})()
