/* 3 · Process management (Lecture 4, Lab 1) */
const GP='3 · Process management (L4)';

/* Ubuntu command table used by many screens: [command, what you see, why it matters] */
const cmds=rows=>table(['Type this on Ubuntu','What you see','Why it matters'],rows.map(r=>[`<code>${r[0].replace(/\n/g,'<br>')}</code>`,r[1],r[2]]));

add('process',GP,'Program vs process, PCB','A program on the disk becomes a process in RAM','Press a line of the C code to see where it lives in the process. Then press a field of the PCB.',
()=>`${docBox(['A program becomes a process only when an executable file is loaded into memory.'],'Lecture 4, page 2')}
${table(['','Program','Process'],[['What it is','A passive file on the disk (a.out)','An active program in execution'],['State','Lifeless list of instructions','Has a [[PC|program counter]] that points to the next instruction'],['Uses','Only disk space','RAM, CPU time, registers, I/O']])}
<h3>Inside a process: four parts</h3>
<div class="g2"><div class="card"><div class="stk" id="prStk"></div><p class="sm mu">Low addresses at the bottom, high at the top.</p></div>
<div class="card"><pre class="code" id="prCode"></pre><div id="prWhy" aria-live="polite"><p class="mu">Press a line of code.</p></div></div></div>
${docBox(['Stack: (Top, grows downward) Temporary data. Stores function parameters, return addresses, and local variables (e.g., int i;).','Heap: (Middle, grows upward) Memory dynamically allocated during runtime (e.g., using malloc ()) .','Data Section: Global and static variables initialized by the programmer (e.g., int y = 15;).','Text Section: (Bottom) The compiled, executable program code.'],'Lecture 4, page 3')}
<h3>The PCB: the OS keeps one card for each process</h3>
<div class="lab"><div class="card"><div class="ga" id="prPcb"></div></div><div class="card" id="prPcbI"><p class="mu">Press a field.</p></div></div>
${docBox(['The OS’s repository for all data needed to start, track, or restart a process.','Also known as a Task Control Block.'],'Lecture 4, page 4')}
${rest('The [[PCB]] is the order ticket on the manager’s board: whose order, how far the chef got, what is on the tray. The chef (CPU) can stop and come back later because the ticket remembers everything.')}
${hwos('The CPU holds the live values: [[PC|program counter]] and registers. When it is interrupted, it jumps to kernel code.','The OS copies those values into the PCB, and later copies them back. The PCB lives in kernel memory, not inside the process.')}`,
el=>{const S={stack:['Stack','pink','grows down ↓. Local variables, parameters, return addresses.'],gap:['free space','grey','The stack and the heap grow toward each other here.'],heap:['Heap','purple','grows up ↑. malloc() memory.'],data:['Data','green','Global and static variables.'],text:['Text','blue','The machine code of the program.']};
 $('#prStk',el).innerHTML=Object.entries(S).map(([k,v])=>`<div class="stl" data-s="${k}" style="--c:var(--${v[1]});--cs:var(--${v[1]}-s)${k==='gap'?';border-style:dashed;min-height:44px':''}">${v[0]}<div class="sm" style="font-weight:400">${v[2]}</div></div>`).join('');
 const L=[['#include <stdio.h>',''],['#include <stdlib.h>',''],['int x;','data','A global with no value. It is in the data part (the area for zero values is called BSS: extra, not in your slides).'],['int y = 15;','data','A global with a value: data section, as the slide says.'],['int main(int arg, char *argv[]) {','text','The code of main is compiled into machine code: text section.'],['  int *values;','stack','A local variable: on the stack. It only holds an address.'],['  int i;','stack','A local variable: on the stack (the slide’s own example).'],['  values = (int *)malloc(sizeof(int)*5);','heap','malloc asks for 5 ints while the program runs: they are on the heap. The pointer values (on the stack) points to them.'],['  for (i = 0; i < 5; i++) {','text','Instructions: text section.'],['    values[i] = i;','heap','Writes into the 5 ints on the heap.'],['  }',''],['  return 0;','text','When main returns, its stack frame is removed.'],['}','']];
 $('#prCode',el).innerHTML=L.map((l,i)=>l[1]?`<button class="cl" data-i="${i}">${esc(l[0])}</button>`:`<span class="cl">${esc(l[0])}</span>`).join('\n');
 $$('#prCode button',el).forEach(b=>b.onclick=()=>{const l=L[+b.dataset.i];$$('#prCode button',el).forEach(x=>x.classList.toggle('on',x===b));$$('.stl',el).forEach(x=>x.classList.toggle('on',x.dataset.s===l[1]));$('#prWhy',el).innerHTML=`<p><b>${S[l[1]][0]}.</b> ${l[2]}</p>`});
 const F=[['Process state','running, waiting, ready…','The scheduler reads it to know who can run.'],['Process number (PID)','for example 8416','The name of the process. getpid() returns it.'],['Program counter','address of the next instruction','Saved when the process stops, so it continues from the same place.'],['CPU registers','accumulators, stack pointer…','Saved when interrupted, loaded again later.'],['CPU scheduling info','priority, queue pointers','Used by the CPU scheduler (topic 5).'],['Memory limits','base and limit registers','Where the process is in RAM (topic 6).'],['I/O status','open files, devices','The files and devices it uses.']];
 $('#prPcb',el).innerHTML=F.map((f,i)=>`<button class="svb" data-i="${i}">${f[0]}</button>`).join('');
 $$('#prPcb button',el).forEach(b=>b.onclick=()=>{const f=F[+b.dataset.i];$$('#prPcb button',el).forEach(x=>x.classList.toggle('on',x===b));$('#prPcbI',el).innerHTML=`<h3>${f[0]}</h3><p><b>Example:</b> ${f[1]}</p><p>${f[2]}</p><p class="sm mu">Lecture 4, page 4</p>`})});

/* The 5 states, drawn small enough for a phone. */
const STN={new:[50,38,'new'],ready:[86,150,'ready'],running:[274,150,'running'],waiting:[180,256,'waiting'],term:[310,38,'terminated']};
const STE={adm:['new','ready','admitted'],disp:['ready','running','scheduler dispatch'],intr:['running','ready','interrupt'],io:['running','waiting','I/O or event wait'],done:['waiting','ready','I/O or event completion'],exit:['running','term','exit']};
const stDraw=()=>{const P=(a,b,bend)=>{const[x1,y1]=STN[a],[x2,y2]=STN[b],mx=(x1+x2)/2+bend[0],my=(y1+y2)/2+bend[1];return`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`};
 const bend={adm:[-30,0],disp:[0,-34],intr:[0,34],io:[40,0],done:[-40,0],exit:[0,0]},lab={adm:[14,96],disp:[180,112],intr:[180,196],io:[262,222],done:[100,222],exit:[302,96]};
 return`<svg viewBox="0 0 360 300" class="st" role="img" aria-label="The five process states"><defs><marker id="sta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
 ${Object.entries(STE).map(([k,[a,b,t]])=>`<g class="se" data-e="${k}"><path d="${P(a,b,bend[k])}" marker-end="url(#sta)"/><text x="${lab[k][0]}" y="${lab[k][1]}">${t}</text></g>`).join('')}
 ${Object.entries(STN).map(([k,[x,y,t]])=>`<g class="sn" data-n="${k}"><ellipse cx="${x}" cy="${y}" rx="${k==='term'?46:42}" ry="22"/><text x="${x}" y="${y+5}">${t}</text></g>`).join('')}</svg>`};
const stLight=(el,n,e)=>{$$('.sn',el).forEach(g=>g.classList.toggle('on',g.dataset.n===n));$$('.se',el).forEach(g=>g.classList.toggle('on',g.dataset.e===e))};

add('states',GP,'States, context switch','The life of a process: 5 states and the context switch','Play the life of the Calculator process. Then watch the CPU switch from P0 to P1.',
()=>`<div class="lab"><div class="card"><div id="stD"></div></div><div class="card"><div id="stP"></div><div id="stT" aria-live="polite"></div></div></div>
${docBox(['New: The process is being created.','Ready: Waiting in a queue to be assigned to a CPU core.','Running: Instructions are actively being executed.','(Note: Only ONE process can run on a CPU core at any given instant).','Waiting: Paused, waiting for an event (like I/O completion) to occur.','Terminated: The process has finished execution.'],'Lecture 4, page 5')}
<h3>The context switch: P0 stops, P1 runs</h3>
<div class="lab"><div class="card"><div class="g3" id="csBox"></div></div><div class="card"><div id="csP"></div><div id="csT" aria-live="polite"></div></div></div>
${docBox(['When CPU switches to another process, the system must save the state of the old process and load the saved state for the new process via a context switch','Context of a process represented in the PCB','Context-switch time is pure overhead; the system does no useful work while switching','– The more complex the OS and the PCB ➔ the longer the context switch','Time dependent on hardware support','– Memory speed and number of registered to be copied','Typical speeds are a few milliseconds'],'Lecture 4, page 6')}
${ask('Your notebook says the CPU is “empty (idle) when switching from a process to another process”. The slide says the switch is “pure overhead; the system does no useful work”. Both agree that no user work is done, but during the switch the CPU is busy running OS code (saving and loading PCBs), so it is not really idle. The “idle” in the slide drawing (page 7) is the process that is not running.')}
${rest('A context switch is the chef putting one order ticket back on the board and picking up another. Nobody gets food during that moment.')}`,
el=>{$('#stD',el).innerHTML=stDraw();
 const L=[{n:'new',e:'',t:'You open Calculator. The OS is creating the process.',hw:'',os:'Makes a PCB, gives a PID, loads the program into RAM.'},
  {n:'ready',e:'adm',t:'Admitted: it waits in the ready queue.',hw:'',os:'Links its PCB to the tail of the ready queue.'},
  {n:'running',e:'disp',t:'The scheduler picks it. The dispatcher gives it the CPU.',hw:'The CPU loads its registers and PC, switches to user mode and runs its code.',os:'Scheduler chooses, dispatcher does the context switch (Lecture 7, page 7).'},
  {n:'ready',e:'intr',t:'The timer interrupts: its time is up.',hw:'The timer sends an interrupt. The CPU jumps to the OS in kernel mode.',os:'Saves its state in the PCB and puts it back in the ready queue. Another process runs.'},
  {n:'running',e:'disp',t:'Its turn again. It continues from the saved PC.',hw:'Registers and PC come back from the PCB.',os:'Dispatches it again.'},
  {n:'waiting',e:'io',t:'It reads a file from the disk (I/O).',hw:'The disk controller starts working (maybe with DMA).',os:'Moves the PCB to a waiting queue and runs another ready process. The CPU does not sit idle.'},
  {n:'ready',e:'done',t:'The disk finishes.',hw:'The disk controller sends an interrupt.',os:'Moves the PCB back to the ready queue.'},
  {n:'running',e:'disp',t:'It runs again and shows the result.',hw:'The CPU runs its code.',os:'Dispatches it.'},
  {n:'term',e:'exit',t:'You close Calculator: exit().',hw:'',os:'Frees its memory and files. The parent collects the exit status with wait().'}];
 player($('#stP',el),{steps:L,draw:(s)=>{stLight(el,s?s.n:'',s?s.e:'');$('#stT',el).innerHTML=s?`<p class="big">${s.t}</p>${hwos(s.hw,s.os)}`:'<p class="mu">Press <b>Next step</b>. The state lights up in the drawing.</p>'}});
 const C=[{r:'P0',pc:'0x4A10',a:'7',p0:'running',p1:'ready',P0:'(old values)',P1:'PC 0x8C04, ACC 42',t:'P0 is running.',hw:'The CPU runs P0: PC = 0x4A10, ACC = 7.',os:''},
  {r:'OS',pc:'kernel',a:'7',p0:'running',p1:'ready',P0:'(old values)',P1:'PC 0x8C04, ACC 42',t:'1. An interrupt or system call happens while P0 runs.',hw:'The CPU stops P0 between two instructions, saves the PC and jumps to the OS (kernel mode).',os:''},
  {r:'OS',pc:'kernel',a:'7',p0:'ready',p1:'ready',P0:'PC 0x4A10, ACC 7',P1:'PC 0x8C04, ACC 42',t:'2. The OS saves the exact state of P0 into PCB0.',hw:'',os:'Copies PC and registers into PCB0. P0 is now ready (or waiting).'},
  {r:'OS',pc:'kernel',a:'42',p0:'ready',p1:'running',P0:'PC 0x4A10, ACC 7',P1:'PC 0x8C04, ACC 42',t:'3. The OS reloads the saved state of P1 from PCB1.',hw:'The registers get P1’s values.',os:'Copies PCB1 into the CPU registers, switches back to user mode.'},
  {r:'P1',pc:'0x8C04',a:'42',p0:'ready',p1:'running',P0:'PC 0x4A10, ACC 7',P1:'(in the CPU now)',t:'4. P1 resumes exactly where it stopped.',hw:'The CPU runs P1 from PC = 0x8C04.',os:''}];
 player($('#csP',el),{steps:C,draw:(s)=>{const x=s||C[0];$('#csBox',el).innerHTML=`<div class="card kcard k-hw"><span class="tag">CPU</span><p class="big">${x.r==='OS'?'OS code':x.r}</p><p class="mono sm">PC ${x.pc}<br>ACC ${x.a}</p></div><div class="card kcard k-os"><span class="tag">PCB0</span><p><b>P0: ${x.p0}</b></p><p class="mono sm">${x.P0}</p></div><div class="card kcard k-os"><span class="tag">PCB1</span><p><b>P1: ${x.p1}</b></p><p class="mono sm">${x.P1}</p></div>`;
  $('#csT',el).innerHTML=s?`<p class="big">${s.t}</p>${hwos(s.hw,s.os)}`:'<p class="mu">Press <b>Next step</b>. Lecture 4, page 7.</p>'}})});

/* fork tracer: tree, output, process table and the ps line, for a list of programs */
function forkLab(el,keys,pre){const id=s=>pre+s;
 el.innerHTML=`<div class="row m"><label>Program <select id="${id('S')}">${keys.map(k=>`<option value="${k}">${FORKP[k].t}</option>`).join('')}</select></label></div>
 <div class="lab"><div><div class="card"><div id="${id('T')}"></div><p class="sm mu"><span class="tag k-meas">green</span> running · <span class="tag k-hw">blue</span> ready · <span class="tag k-os">orange</span> waiting or sleeping · grey dashed = zombie · faded = gone</p></div>
 <div class="card" style="margin-top:14px"><div id="${id('P')}"></div><div id="${id('L')}" aria-live="polite"></div></div></div>
 <div><div class="card"><h3>The code</h3><pre class="code" id="${id('C')}"></pre><p class="sm mu" id="${id('W')}"></p></div>
 <div class="card" style="margin-top:14px"><h3>Screen output</h3><pre class="code" id="${id('O')}"></pre><h3>What <code>ps -o pid,ppid,stat</code> would show</h3><div id="${id('Q')}"></div></div></div></div>`;
 let R,K=keys[0];
 const tree=(snap,fin)=>{const all=fin.P,depth={},row={};const d=p=>p.ppid0===R.shell.pid?1:d(all.find(q=>q.pid===p.ppid0))+1;all.forEach(p=>{depth[p.pid]=d(p);(row[depth[p.pid]]=row[depth[p.pid]]||[]).push(p.pid)});
  const H=Math.max(...Object.values(depth)),W=360,hgt=70+H*72,pos={};pos[R.shell.pid]=[W/2,26];
  Object.entries(row).forEach(([dd,ids])=>ids.forEach((pid,i)=>pos[pid]=[W*(i+1)/(ids.length+1),26+dd*72]));
  const st={};snap.forEach(s=>st[s.pid]=s);const orph=snap.some(s=>s.ppid===1);
  return`<svg viewBox="0 0 ${W} ${hgt}" class="ft" role="img" aria-label="Process tree">${all.map(p=>{const a=pos[p.ppid0],b=pos[p.pid];return st[p.pid]?`<path d="M${a[0]} ${a[1]+16}L${b[0]} ${b[1]-18}"/>`:''}).join('')}
  <g class="fn shell"><rect x="${W/2-44}" y="8" width="88" height="34" rx="8"/><text x="${W/2}" y="30">bash ${R.shell.pid}</text></g>
  ${orph?`<g class="fn init"><rect x="${W-84}" y="8" width="78" height="34" rx="8"/><text x="${W-45}" y="30">init 1</text></g>`:''}
  ${all.map(p=>{const s=st[p.pid];if(!s)return'';const[x,y]=pos[p.pid];return`<g class="fn s-${s.st}"><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y+5}">${p.pid}</text>${s.ppid===1?`<text class="ns" x="${x}" y="${y+36}">adopted by 1</text>`:''}</g>`}).join('')}</svg>`};
 const load=()=>{const P=FORKP[K];R=forkRun(P.p,P.main);$('#'+id('C'),el).textContent=P.c;$('#'+id('W'),el).textContent=P.src;pl.load()};
 const pl=player($('#'+id('P'),el),{next:'Next event',speed:1400,steps:()=>R?R.log:[],draw:(s,i)=>{if(!R)return;const snap=s?s.snap:[{...R.P[0],st:'ready'}].map(p=>({pid:p.pid,ppid:p.ppid0,ppid0:p.ppid0,st:'ready',vars:{}}));
  $('#'+id('T'),el).innerHTML=tree(snap,R);
  $('#'+id('O'),el).textContent=(s?s.out:[]).map(o=>o.s.replace(/\n$/,'')).join('\n')||' ';
  const L={running:'R',ready:'R',waiting:'S',sleeping:'S',zombie:'Z'};
  $('#'+id('Q'),el).innerHTML=table(['PID','PPID','STAT','its variables'],snap.filter(x=>x.st!=='gone').map(x=>[x.pid,x.ppid,`<b>${L[x.st]}</b>${x.st==='zombie'?' <span class="sm">&lt;defunct&gt;</span>':''}`,Object.entries(x.vars).map(([k,v])=>`${k}=${v}`).join(', ')||'–']));
  $('#'+id('L'),el).innerHTML=s?`<p><b>Time ${s.t} s.</b> ${s.txt}</p>${hwos(s.hw,s.os)}`:`<p class="mu">Press <b>Next event</b>. PIDs start at 1001 and bash is 500 (made-up numbers, yours will differ).</p>`}});
 $('#'+id('S'),el).onchange=e=>{K=e.target.value;load()};load()}

add('fork',GP,'fork() step by step','fork(): watch the process tree grow','Choose a program from your notebook, the slides or Lab 1. Press Next event: the tree, the output and the ps table change together.',
()=>`<div id="fkLab"></div>
${docBox(['Mechanism: fork() creates a new process by duplicating the parent’s address space.','Both continue execution at the instruction immediately following the fork().','In the Child Process: fork() returns 0.','In the Parent Process: fork() returns the non-zero PID of the new child.'],'Lecture 4, page 9')}
<div class="g2"><div class="card"><h3>How many processes?</h3><p>Each <code>fork()</code> that every process runs doubles the number: <b>n</b> forks in a row give <b>2<sup>n</sup></b> processes, so <b>2<sup>n</sup> − 1</b> children. Try <i>fork(); fork(); fork();</i>: 8 processes.</p>
<p>Your notebook: “the only difference between the 2 processes is the value the fork returns”. Right. Even the PC is copied, so the child starts right after fork().</p></div>
<div class="card"><h3>exec() after fork()</h3>${docBox(['exec () completely replaces the child process’s memory space (Text, Data, Heap, Stack) with a brand new program.','Because the original address space is entirely overwritten, exec () does not return control to the original calling program unless a fatal error occurs.'],'Lecture 4, page 11')}<p class="sm">Choose “Lab 1, task 4” above to see it: same PID, new program.</p></div></div>
${hwos('fork() is a system call, so the CPU traps into kernel mode. Copying memory uses the MMU and RAM (real systems copy only when a page is written: extra, not in your slides).','The OS makes a new PCB and PID, copies the parent’s memory, puts the child in the ready queue, and returns two different values.')}
${extra('The slide code writes <code>printf(stderr, "Fork Failed\\n")</code>. In real C this must be <code>fprintf(stderr, …)</code>. Your notebook writes <code>#include &lt;wait.h&gt;</code>: the usual header is <code>&lt;sys/wait.h&gt;</code> (as in your q1.c). On Ubuntu both work.')}
${life('Every program you start from the terminal is a fork() of bash followed by exec() of your program. That is why getppid() in your notebook was always the same number: it is your terminal’s bash.')}`,
el=>forkLab($('#fkLab',el),['htu','y','ifelse','chain','two','three','lab1','exec'],'fk'));

add('zombie',GP,'Zombie, orphan, wait()','Zombies and orphans: who cleans up?','Run the two lab programs. Look at the STAT column: Z is a zombie. Look at the PPID: 1 means init adopted an orphan.',
()=>`<div class="g2"><div class="card kcard k-state"><span class="tag">Zombie</span>${docBox(['Definition: A process that has terminated, but whose parent has not yet called wait ().','The State: All processes briefly become zombies when they terminate.','The Problem: Their memory and resources are deallocated, but their entry must remain in the OS Process Table to hold their exit status. Until the parent calls wait() to collect this status, the process identifier (PID) cannot be freed.'],'Lecture 4, page 14')}</div>
<div class="card kcard k-state"><span class="tag">Orphan</span>${docBox(['Definition: A child process whose parent terminated without invoking wait ().','The OS Resolution: Traditional UNIX systems solve this abandonment by assigning the init process (or systemd in Linux) as the new parent.','The Cleanup: The init process periodically invokes wait (), successfully collecting the orphans’ exit statuses and finally releasing their Process Table entries.'],'Lecture 4, page 15')}</div></div>
<div id="zbLab"></div>
<h3>The diagnostic matrix</h3>
${table(['','Child','Parent','In process table?','How it ends'],[['Normal','Terminated','Paused in wait()','Removed immediately','Cleaned seamlessly'],['[[Zombie]]','Terminated','Busy or failed to call wait()','Yes, stuck occupying a slot','Parent must call wait() one day'],['[[Orphan]]','Still running','Terminated','Yes (normal)','Adopted by init']])}
<p class="sm mu">Lecture 4, page 16.</p>
${docBox(['Cascading Termination:','In some operating systems, a child is strictly forbidden from existing if its parent has died. If a parent terminates (normally or abnormally), the OS initiates a mandatory cascading termination of all its children, grandchildren, and subsequent descendants.'],'Lecture 4, page 13')}
${ask('Your notebook says an orphan gets “the terminal” as its new parent. The slide says <b>init</b> (or systemd), PID 1. On the Ubuntu desktop you may really see another number: a helper process (systemd --user) can adopt orphans instead of PID 1. Write the slide’s answer in the exam.')}
${ask('Your notebook says a zombie’s “PCB still shows that it is running”. The slide says the process has ended and only its entry stays, to keep the exit status. In <code>ps</code> its state is Z (defunct), not running.')}
<h3>Try Lab 1 on Ubuntu</h3>
${cmds([['gcc q3.c -o zombie &amp;&amp; ./zombie &amp;','The program runs in the background (& gives the terminal back to you).','Your notebook: & lets you type commands while it runs.'],['ps -o pid,ppid,stat,cmd','The child has STAT Z and the word &lt;defunct&gt; while the parent sleeps 30 s.','This is the zombie: ended, but still in the process table.'],['gcc q2.c -o orphan &amp;&amp; ./orphan','The second line shows a new parent number.','The parent died first, so the child was adopted.'],['pstree -p','The whole tree of processes with PIDs.','Shows who is the parent of whom: init/systemd at the top.'],['kill -9 &lt;pid&gt;','Ends a process by its PID.','Killing a zombie does nothing: it is already dead. Kill or fix its parent.']])}`,
el=>forkLab($('#zbLab',el),['zombie','orphan','lab1'],'zb'));

DOC.push({t:'Program vs process',w:['A program becomes a process only when an executable file is loaded into memory.'],src:'Lecture 4, page 2'},
 {t:'PCB',w:['The OS’s repository for all data needed to start, track, or restart a process.','Also known as a Task Control Block.'],src:'Lecture 4, page 4'},
 {t:'Context switch',w:['Context-switch time is pure overhead; the system does no useful work while switching'],src:'Lecture 4, page 6'},
 {t:'fork()',w:['In the Child Process: fork() returns 0.','In the Parent Process: fork() returns the non-zero PID of the new child.'],src:'Lecture 4, page 9'},
 {t:'Zombie',w:['Definition: A process that has terminated, but whose parent has not yet called wait ().'],src:'Lecture 4, page 14'},
 {t:'Orphan',w:['Definition: A child process whose parent terminated without invoking wait ().'],src:'Lecture 4, page 15'});
QUIZ.push(['What does fork() return in the child?',['The child’s PID','0','−1','The parent’s PID'],1,'0 in the child, the child’s PID in the parent, −1 if it fails (Lecture 4, page 9).','fork'],
 ['A program has fork(); fork(); fork(); How many processes in total?',['3','6','8','4'],2,'Each fork doubles: 2³ = 8 processes (7 children).','fork'],
 ['A child has ended, but its parent never called wait(). The child is…',['an orphan','a zombie','running','adopted by init'],1,'Ended + no wait() = zombie (Lecture 4, page 14).','zombie'],
 ['Who becomes the new parent of an orphan, according to the slides?',['The terminal','The kernel, PID 0','init (systemd), PID 1','Nobody'],2,'Lecture 4, page 15.','zombie'],
 ['Where does the OS save the PC and registers of a process that stops?',['In the cache','In its PCB','On the disk','In the TLB'],1,'Lecture 4, pages 4 and 7.','states'],
 ['malloc() memory lives in the…',['stack','text section','heap','data section'],2,'Lecture 4, page 3.','process']);
ASK.push({q:'Who adopts an orphan: the terminal or init?',why:'Your notebook: the terminal assigns it a parent. Slides: init (systemd), PID 1. On Ubuntu desktop a systemd --user helper may adopt it.',src:'Lecture 4, page 15; your notebook'},
 {q:'Is a zombie “still running”?',why:'Your notebook: the PCB still shows running. Slides: it has terminated; only the table entry stays for the exit status.',src:'Lecture 4, page 14; your notebook'},
 {q:'Is the CPU idle during a context switch?',why:'Your notebook: the CPU is empty (idle) when switching. Slide: pure overhead, no useful work. The CPU runs OS code then.',src:'Lecture 4, pages 6 and 7; your notebook'},
 {q:'Does the kernel always have PID 0?',why:'Your notebook says so. The slide tree starts at init = 1 and kthreadd = 2 and shows no PID 0. (In Linux, PID 0 is the idle task, not a normal process.)',src:'Lecture 4, page 8; your notebook'});
