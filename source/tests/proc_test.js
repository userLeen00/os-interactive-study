/* Run: cat screens/05_proc_engine.js tests/proc_test.js > t.js && osascript -l JavaScript t.js */
(()=>{const bad=[],R=k=>forkRun(FORKP[k].p,FORKP[k].main),lines=r=>r.out.map(o=>o.s.trim());
const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))bad.push(`${n}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`)};
let r=R('htu');eq('htu lines',lines(r),['HTU','OS','OS']);eq('htu procs',r.P.length,2);
r=R('y');eq('y lines',lines(r),['y= 8','y= 8']);
r=R('chain');eq('chain procs',r.P.length,3);eq('chain tree',r.P.map(p=>p.ppid0),[500,1001,1002]);
r=R('two');eq('two procs',r.P.length,4);eq('two lines',r.out.length,4);
r=R('three');eq('three procs',r.P.length,8);
for(let n=1;n<=4;n++){const x=forkRun({m:loopFork(n)},'m');eq('loop '+n,x.P.length,2**n)}
r=R('lab1');eq('lab1 procs',r.P.length,5);eq('lab1 last',lines(r).at(-1),'All children finished.');eq('lab1 first',lines(r)[0],'P1 (parent): pid = 1001');
eq('lab1 all children of P1',r.P.slice(1).map(p=>p.ppid),[1001,1001,1001,1001]);
r=R('ifelse');eq('ifelse',lines(r),['Parent Process: PID = 1001','Child Process: PID = 1002']);
r=R('orphan');eq('orphan lines',lines(r),['Parent: pid = 1001','Child: parent = 1001','Child: new parent = 1']);
eq('orphan flag',!!r.P[1].orphan,true);
r=R('zombie');const zs=r.log.filter(e=>e.snap.some(s=>s.pid===1002&&s.st==='zombie')).length;if(!zs)bad.push('zombie never seen');
eq('zombie gone at end',r.P[1].st,'gone');
r=R('exec');eq('exec lines',lines(r),['Parent waiting','This is a chiled Process','Chiled finished','Parent done']);
eq('exec code',r.P[1].code,'q4_child');
// every process ends, nothing stuck
for(const k in FORKP){const x=R(k);if(x.P.some(p=>!['gone','zombie'].includes(p.st)))bad.push(k+' left a process '+JSON.stringify(x.P.map(p=>[p.pid,p.st])))}
return bad.join('\n')||'OK: all fork tests pass'})()
