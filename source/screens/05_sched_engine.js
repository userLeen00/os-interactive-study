/* CPU scheduling model. No page code here, so it can be tested alone with the examples from the slides.
   p: [{n:'P1',a:arrival,b:burst,pr:priority}]  alg: FCFS SJF SRTF PRI PRIP RR MLFQ
   o: {q:quantum, high:true when a bigger number is more important, qs:[8,16] quantums of the MLFQ queues (the last queue is FCFS)}
   Ties: the process that came first wins. RR: a process that arrives at the moment the time is up goes in the queue BEFORE the stopped one (Lecture 8, page 15).
   Response time = first time on the CPU - arrival. */
function schedule(p,alg,o={}){if(alg==='MLFQ')return mlfq(p,o.qs||[8,16]);
  const L=p.map((x,i)=>({...x,i,left:x.b})),g=[],log=[];let t=0,run=null,used=0,Q=[],came=new Set(),done=0,sw=0;
  const key={FCFS:x=>x.a,SJF:x=>x.b,SRTF:x=>x.left,PRI:x=>o.high?-x.pr:x.pr,PRIP:x=>o.high?-x.pr:x.pr}[alg],pre=alg==='SRTF'||alg==='PRIP';
  const best=()=>Q.reduce((m,x)=>!m||key(x)<key(m)||key(x)===key(m)&&(x.a<m.a||x.a===m.a&&x.i<m.i)?x:m,null);
  const why=()=>({FCFS:'it came first',SJF:'it has the shortest burst',SRTF:'it has the least time left',PRI:'it has the highest priority',PRIP:'it has the highest priority',RR:'it is at the head of the queue'}[alg]);
  while(done<L.length&&t<9999){const ev=[];
    for(const x of L)if(x.a<=t&&!came.has(x)){came.add(x);Q.push(x);ev.push(`${x.n} arrives`)}
    if(run&&!run.left){run.c=t;ev.push(`${run.n} finishes`);done++;run=null;if(done===L.length){log.push({t,run:null,q:[],ev});break}}
    if(run&&alg==='RR'&&used===o.q){ev.push(`time is up for ${run.n}`);Q.push(run);run=null}
    if(run&&pre&&Q.length){const m=best();if(key(m)<key(run)){ev.push(`${run.n} is stopped (preempted)`);Q.push(run);run=null}}
    if(!run&&Q.length){run=alg==='RR'?Q[0]:best();Q=Q.filter(x=>x!==run);used=0;if(run.f===undefined)run.f=t;sw++;ev.push(`${run.n} gets the CPU: ${why()}`)}
    const n=run?run.n:null,l=g[g.length-1];if(l&&l.n===n&&!ev.some(e=>e.includes('gets the CPU')))l.e=t+1;else g.push({n,s:t,e:t+1});
    if(ev.length)log.push({t,run:n,q:Q.map(x=>x.n),ev});
    if(run){run.left--;used++}t++}
  return result(L,g,log,sw)}
function result(L,g,log,sw){const r=L.map(x=>({n:x.n,a:x.a,b:x.b,pr:x.pr,c:x.c,tat:x.c-x.a,w:x.c-x.a-x.b,rt:x.f-x.a})),avg=k=>r.reduce((s,x)=>s+x[k],0)/r.length;
  return{g,log,r,aw:avg('w'),at:avg('tat'),ar:avg('rt'),sw}}
/* Multilevel feedback queue (Lecture 8, pages 17 and 18): queue 0 has quantum qs[0], queue 1 has qs[1], the last queue is FCFS.
   A new process enters queue 0. If it uses its whole quantum it goes down one queue. A process in a higher queue stops a lower one. */
function mlfq(p,qs){const L=p.map((x,i)=>({...x,i,left:x.b,lv:0})),g=[],log=[],Q=qs.map(()=>[]).concat([[]]);let t=0,run=null,used=0,came=new Set(),done=0,sw=0;
  const top=()=>Q.findIndex(q=>q.length);
  while(done<L.length&&t<99999){const ev=[];
    for(const x of L)if(x.a<=t&&!came.has(x)){came.add(x);Q[0].push(x);ev.push(`${x.n} arrives in queue 0`)}
    if(run&&!run.left){run.c=t;ev.push(`${run.n} finishes`);done++;run=null;if(done===L.length){log.push({t,run:null,q:[],ev});break}}
    if(run&&run.lv<qs.length&&used===qs[run.lv]){run.lv++;ev.push(`${run.n} used its whole quantum: down to queue ${run.lv}`);Q[run.lv].push(run);run=null}
    if(run){const k=top();if(k>=0&&k<run.lv){ev.push(`${run.n} is stopped: a process waits in a higher queue`);Q[run.lv].push(run);run=null}}
    if(!run&&top()>=0){const k=top();run=Q[k].shift();used=0;if(run.f===undefined)run.f=t;sw++;ev.push(`${run.n} gets the CPU from queue ${k}${k<qs.length?` (quantum ${qs[k]})`:' (FCFS)'}`)}
    const n=run?run.n:null,l=g[g.length-1];if(l&&l.n===n&&!ev.some(e=>e.includes('gets the CPU')))l.e=t+1;else g.push({n,s:t,e:t+1});
    if(ev.length)log.push({t,run:n,q:Q.flatMap((q,k)=>q.map(x=>`${x.n}·Q${k}`)),ev});
    if(run){run.left--;used++}t++}
  return result(L,g,log,sw)}
const PS=s=>s.split(' ').map((x,i)=>{const[a,b,pr]=x.split(',').map(Number);return{n:'P'+(i+1),a,b,pr:pr??0}});
/* Every solved example: [name, processes as arrival,burst,priority, algorithm, options, average waiting, average turnaround, where] */
const SOLVED=[
 ['First example','0,24 0,3 0,3','FCFS',{},17,null,'Lecture 7, page 13'],
 ['Problem 1, convoy','4,5 6,4 0,3 6,2 5,4','FCFS',{},4.4,8,'Lecture 7, pages 15 to 17'],
 ['SJF example','0,6 0,8 0,7 0,3','SJF',{},7,null,'Lecture 7, page 19'],
 ['Preemptive SJF example','0,8 1,4 2,9 3,5','SRTF',{},6.5,null,'Lecture 7, page 20'],
 ['SRTF problem 1','0,12 2,4 3,6 8,5','SRTF',{},5.5,null,'Lecture 7, pages 21 and 22'],
 ['SRTF problem 2','0,10 3,6 7,1 8,3','SRTF',{},null,8.25,'Lecture 7, pages 23 and 24'],
 ['Priority example','0,10,3 0,1,1 0,2,4 0,1,5 0,5,2','PRI',{},8.2,null,'Lecture 8, page 3'],
 ['Priority problem 1','0,11,2 5,28,0 12,2,3 2,10,1 9,16,4','PRIP',{},29,null,'Lecture 8, pages 5 and 6'],
 ['Priority problem 2','0,4,2 1,3,3 2,1,4 3,5,5 4,2,5','PRI',{high:true},5.2,8.2,'Lecture 8, pages 7 and 8'],
 ['RR example','0,24 0,3 0,3','RR',{q:4},17/3,47/3,'Lecture 8, pages 11 to 13'],
 ['RR problem','0,5 1,3 2,1 3,2 4,3','RR',{q:2},5.8,8.6,'Lecture 8, pages 14 to 16'],
 ['Notebook: SJF, no preemption','0,7 2,4 4,1 5,4','SJF',{},4,8,'Your notebook'],
 ['Notebook: SJF, preemptive','0,7 2,4 4,1 5,4','SRTF',{},3,7,'Your notebook'],
 ['Notebook: Round-Robin, quantum 20','0,53 0,17 0,68 0,24','RR',{q:20},73,113.5,'Your notebook (fixed waiting times, see the note)'],
 ['Lab: FCFS','0,8,3 1,4,1 2,9,4 3,5,2','FCFS',{},8.75,15.25,'CPU scheduling lab, your table'],
 ['Lab: SJF','0,8,3 1,4,1 2,9,4 3,5,2','SJF',{},7.75,14.25,'CPU scheduling lab, your table'],
 ['Lab: Priority (1 = highest)','0,8,3 1,4,1 2,9,4 3,5,2','PRI',{},7.75,14.25,'CPU scheduling lab (your table says 7.25 for waiting: it should be 7.75, see the note)'],
 ['Lab: Round-Robin, quantum 4','0,8,3 1,4,1 2,9,4 3,5,2','RR',{q:4},11.75,18.25,'CPU scheduling lab, your table'],
];
