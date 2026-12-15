/* 4 · Interprocess communication (Lecture 5, Lab 2) */
const GI='4 · Interprocess communication (L5)';

/* Bounded buffer model: capacity c (0 = zero capacity, Infinity = unbounded). Returns what happens to one action. */
function bufAct(st,act,o){const s={...st,q:[...st.q]};let msg;
  if(act==='send'){
    if(o.cap===0){if(s.recvWaiting){s.recvWaiting=false;s.got=[...s.got,s.n];msg=`Item ${s.n} goes straight to the waiting receiver (rendezvous).`;s.n++}
      else if(o.bs){s.sendBlocked=true;msg='Zero capacity: no message can wait in the link, so the sender blocks until the receiver takes it.'}else msg='Zero capacity and a non-blocking send: the message cannot be kept. It fails.'}
    else if(s.q.length>=o.cap){msg=o.bs?`The buffer is full (${o.cap} of ${o.cap}). The sender (producer) must block.`:'The buffer is full. A non-blocking send returns at once with an error.';if(o.bs)s.sendBlocked=true}
    else{s.q.push(s.n);msg=`Item ${s.n} goes into the buffer.`;s.n++;if(s.recvWaiting){s.recvWaiting=false;s.got=[...s.got,s.q.shift()];msg+=' The waiting receiver takes it at once.'}}}
  else{if(s.q.length){const x=s.q.shift();s.got=[...s.got,x];msg=`The receiver takes item ${x}.`;if(s.sendBlocked){s.sendBlocked=false;if(o.cap===0){s.got=[...s.got,s.n];msg=`The blocked sender hands item ${s.n} over (rendezvous).`;s.n++}else{s.q.push(s.n);msg+=` The blocked sender can now put item ${s.n} in.`;s.n++}}}
    else if(s.sendBlocked&&o.cap===0){s.sendBlocked=false;s.got=[...s.got,s.n];msg=`Rendezvous: item ${s.n} passes from sender to receiver.`;s.n++}
    else{msg=o.br?'The buffer is empty. A blocking receive waits until a message comes.':'The buffer is empty. A non-blocking receive returns null at once.';if(o.br)s.recvWaiting=true}}
  return{s,msg}}

add('ipc',GI,'Shared memory vs messages','How two processes talk','Choose a model and send a message. Watch how many times the kernel is needed. Then play with the buffer.',
()=>`${docBox(['Independent Processes','Definition: Processes that cannot affect or be affected by other executing processes.','Cooperating Processes','Definition: Processes that can affect or be affected by other executing processes.','Core Trait: Any process sharing data with others is cooperating.'],'Lecture 5, page 3')}
<div class="ga">${[['Information sharing','concurrent data access'],['Computation speedup','parallel execution'],['Modularity','dividing system functions'],['Convenience','coordinated simultaneous tasks']].map(x=>`<div class="tyc"><b>${x[0]}</b><div class="sm mu">${x[1]}</div></div>`).join('')}</div>
<p class="sm mu">Why cooperate? Lecture 5, page 3. Your notebook: normally the [[Process|process]]’s address space does not let it go out or in, so “impossible for 2 processes to communicate”, except by IPC.</p>
<h3>The two models</h3>
<div class="lab"><div class="card"><div class="row m"><button class="btn pri" data-m="shm">Shared memory</button><button class="btn" data-m="msg">Message passing</button><button class="btn" id="ipGo">Send one message</button></div><div id="ipD"></div></div>
<div class="card" id="ipT"></div></div>
${table(['','[[SharedMem|Shared memory]]','[[MsgPassing|Message passing]]'],[['How','Both processes read and write one shared region','send() and receive() through a queue in the kernel'],['Kernel needed','Only to set it up','For every message'],['Speed','Extremely fast','Slower'],['Who manages it','The user processes (your notebook: “managed by user”)','The OS (your notebook: pipes are “managed by the OS”)'],['Big problem','Synchronization: do not write the same place at once','Overhead of copying'],['Best for','Big data on one machine','Small messages, distributed systems, chat over the Internet']])}
<p class="sm mu">Lecture 5, pages 4, 5 and 11.</p>
<h3>Naming: who do I send to?</h3>
<div class="g2"><div class="card"><h4>Direct</h4><p><code>send(P, message)</code>, <code>receive(Q, message)</code>. One link, exactly two processes, made automatically.</p><p class="sm"><b>Drawback:</b> hard-coded names. If a process name changes, every process that uses it must be changed.</p><p class="sm mu">Lecture 5, page 6</p></div>
<div class="card"><h4>Indirect</h4><p><code>send(A, message)</code>, <code>receive(A, message)</code> with a [[Mailbox|mailbox]] A. A link can have more than two processes, and two processes can share several mailboxes.</p><p class="sm"><b>Problem:</b> P1 sends to A, P2 and P3 both receive. Who gets it? Fixes: allow only 2 processes per link, or let only one receive at a time (the OS picks, for example Round-Robin, and tells the sender), or only the owner receives, or put the receiver ID in the message.</p><p class="sm mu">Lecture 5, pages 7 and 8</p></div></div>
<h3>Blocking, buffers, producer and consumer</h3>
<div class="lab"><div class="card"><div class="row m"><label>Buffer <select id="bfC"><option value="0">zero capacity</option><option value="3" selected>bounded, n = 3</option><option value="Infinity">unbounded</option></select></label>
<label><input type="checkbox" id="bfS" checked> blocking send</label><label><input type="checkbox" id="bfR" checked> blocking receive</label></div>
<div class="row m"><button class="btn pri" id="bfP">Producer: send</button><button class="btn pri" id="bfK">Consumer: receive</button><button class="btn" id="bfX">Start again</button></div>
<div id="bfD"></div></div><div class="card" id="bfT" aria-live="polite"><p class="mu">Press the two buttons in any order. Try to fill the buffer, and to empty it.</p></div></div>
${table(['Buffer','Producer (sender)','Consumer (receiver)'],[['Zero capacity','Must block until the receiver takes it','–'],['Bounded, n','Waits only when the buffer is full','Waits when it is empty'],['Unbounded','Never waits','May wait when it is empty']])}
${docBox(['Note: When both are blocking, a rendezvous occurs between sender and receiver.'],'Lecture 5, page 9')}
${hwos('Shared memory: the MMU maps the same RAM frames into both processes’ address spaces (extra: this is how “attach” works with paging, topic 6). Message passing: each send and receive is a system call, a trap into kernel mode.','Shared memory: the OS only creates and attaches the segment. Message passing: the kernel keeps the queue, copies every message, and blocks or wakes the processes.')}`,
el=>{let M='shm';const D=()=>{const k=M==='shm';$('#ipD',el).innerHTML=`<svg viewBox="0 0 360 220" class="ipc" role="img" aria-label="${k?'Shared memory':'Message passing'}"><defs><marker id="ipa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--blue)"/></marker></defs>
 <g class="pb"><rect x="10" y="20" width="120" height="56" rx="10"/><text x="70" y="53">process A</text></g><g class="pb"><rect x="230" y="20" width="120" height="56" rx="10"/><text x="290" y="53">process B</text></g>
 ${k?`<g class="sh"><rect x="110" y="100" width="140" height="44" rx="8"/><text x="180" y="127">shared memory</text></g><path class="w" d="M70 76L130 100" marker-end="url(#ipa)"/><path class="w" d="M230 100L290 76" marker-end="url(#ipa)"/>`:`<g class="mq"><rect x="60" y="100" width="240" height="40" rx="8"/><text x="180" y="125">message queue m0 m1 m2 … mn</text></g><path class="w" d="M70 76L120 100" marker-end="url(#ipa)"/><path class="w" d="M240 100L290 76" marker-end="url(#ipa)"/>`}
 <g class="kn"><rect x="10" y="166" width="340" height="44" rx="8"/><text x="180" y="193">kernel</text></g>
 <g id="ipDot"></g></svg>`;$('#ipT',el).innerHTML=k?`<h3>Shared memory</h3>${docBox(['Concept: A region of memory is established that is shared by cooperating processes.','Performance: Extremely fast; bypasses the kernel entirely after initial setup.'],'Lecture 5, page 4')}`:`<h3>Message passing</h3>${docBox(['Concept: Communication takes place by exchanging messages.','Mechanism: A temporary queue mediates the transfer through the operating system kernel.','Performance: Slower (due to OS mediation) but inherently safer; ideal for distributed network environments.'],'Lecture 5, page 4')}`};
 $$('[data-m]',el).forEach(b=>b.onclick=()=>{M=b.dataset.m;$$('[data-m]',el).forEach(x=>x.classList.toggle('pri',x===b));D()});D();
 $('#ipGo',el).onclick=()=>{const k=M==='shm',pts=k?[[70,76],[180,122],[290,76]]:[[70,76],[180,188],[180,120],[180,188],[290,76]];let i=0;const g=$('#ipDot',el);
  const st=()=>{if(i>=pts.length){$('#ipT',el).insertAdjacentHTML('beforeend',`<p class="note ok">${k?'Done: 0 kernel crossings for this message. A writes, B reads the same bytes.':'Done: 2 system calls (send and receive), so 2 trips into the kernel, and the kernel copied the message.'}</p>`);return}g.innerHTML=`<circle class="dot" cx="${pts[i][0]}" cy="${pts[i][1]}" r="9"/>`;i++;setTimeout(st,450)};st()};
 const o=()=>({cap:+$('#bfC',el).value,bs:$('#bfS',el).checked,br:$('#bfR',el).checked});let S;
 const show=m=>{const x=o(),n=x.cap===Infinity?Math.max(5,S.q.length+1):x.cap;$('#bfD',el).innerHTML=`<div class="bfr">${x.cap===0?'<div class="slot z">no slots</div>':[...Array(n)].map((_,i)=>`<div class="slot ${S.q[i]!==undefined?'on':''}">${S.q[i]??''}</div>`).join('')}${x.cap===Infinity?'<div class="slot z">…</div>':''}</div>
  <p class="sm">Producer: <b>${S.sendBlocked?'blocked':'free'}</b> · Consumer: <b>${S.recvWaiting?'blocked':'free'}</b> · consumed so far: ${S.got.join(', ')||'none'}</p>`;if(m)$('#bfT',el).innerHTML=`<p class="big">${m}</p>`};
 const reset=()=>{S={q:[],n:1,got:[],sendBlocked:false,recvWaiting:false};show()};
 $('#bfP',el).onclick=()=>{if(S.sendBlocked)return show('The producer is blocked. Only the consumer can free it now.');const r=bufAct(S,'send',o());S=r.s;show(r.msg)};
 $('#bfK',el).onclick=()=>{if(S.recvWaiting)return show('The consumer is already blocked, waiting. Only a send can wake it.');const r=bufAct(S,'recv',o());S=r.s;show(r.msg)};
 $('#bfX',el).onclick=reset;['#bfC','#bfS','#bfR'].forEach(s=>$(s,el).onchange=reset);reset()});

add('pipes',GI,'Pipes','Pipes: a one-way tube between parent and child','Play the slide program. Watch the file descriptors of each process. Then see why your notebook needed two pipes.',
()=>`<div class="lab"><div class="card"><div id="ppD"></div><div id="ppP"></div></div><div class="card"><pre class="code" id="ppC"></pre><div id="ppT" aria-live="polite"></div></div></div>
${docBox(['Ordinary pipes are therefore unidirectional','Require parent-child relationship between communicating processes','ordinary pipes are constructed using the function pipe(int fd[]) This function creates a pipe that is accessed through the int fd[] file descriptors: fd[0] is the read-end of the pipe, and fd[1] is the write-end.'],'Lecture 5, page 16')}
${table(['','[[Pipe|Ordinary pipe]]','[[NamedPipe|Named pipe]]'],[['Direction','One way (unidirectional)','Both ways (bidirectional)'],['Who can use it','Parent and child only','Any processes, no family needed'],['How many','Two ends: one writer, one reader','Several processes'],['Seen from outside','No: only inside the process that made it','Yes: it has a name']])}
<p class="sm mu">Lecture 5, pages 15 to 17.</p>
<div class="g2"><div class="card"><h3>Your notebook: “this is wrong, we have to have 2 pipes”</h3><p>The child sends A and B, the parent sends the sum back. With one pipe, the child could read its own A back, because both write into the same tube. A pipe is one-way, so two-way talk needs <b>two pipes</b>: one parent → child, one child → parent.</p>
<div class="row m"><button class="btn" data-k="1">One pipe</button><button class="btn" data-k="2">Two pipes</button></div><div id="ppTwo"></div></div>
<div class="card"><h3>The OS manages a pipe (your notebook)</h3><p><b>1. Order:</b> what goes in first is read first: FIFO.</p><p><b>2. Synch:</b> read waits until data is available. Write waits when the pipe is full (your notebook says the OS “makes sure there is always enough space”: it does it by making the writer wait).</p><p>Shared memory has none of this help, which is why your notebook says its code is harder.</p></div></div>
${hwos('Each write() and read() is a system call: a trap into kernel mode. The data sits in a buffer in RAM that belongs to the kernel.','The kernel keeps the pipe buffer, the order (FIFO) and the waiting: a reader sleeps until there is data, a writer sleeps when the buffer is full. When all write ends are closed, read() returns 0 (end of file).')}
<h3>Try it on Ubuntu</h3>
${cmds([['ls | wc -l','The number of files.','The shell makes an ordinary pipe: ls writes, wc reads.'],['mkfifo mypipe','A file of type p appears (ls -l shows prw-…).','A named pipe: it has a name, so any process can open it.'],['cat mypipe   (in one terminal)\necho hi &gt; mypipe   (in another)','“hi” appears in the first terminal.','Two unrelated processes talk. cat waited (blocking read) until data came.'],['ls -l /proc/&lt;pid&gt;/fd','Numbers 0, 1, 2 and more, some pointing to pipe:[…].','These are the file descriptors, like fd[0] and fd[1].']])}`,
el=>{const C=`int fd[2];
pipe(fd);                 // 1
pid_t pid = fork();       // 2
if (pid == 0) {           // child: reader
  close(fd[1]);           // 3
  read(fd[0], buf, 128);  // 5
  close(fd[0]);
} else {                  // parent: writer
  close(fd[0]);           // 4
  write(fd[1], "Hello from parent\\n", 18);
  close(fd[1]);           // reader sees EOF
}`;$('#ppC',el).textContent=C;
 const S=[{t:'pipe(fd) is called before fork().',pr:'r w',ch:'',data:'',hw:'',os:'The kernel makes a pipe buffer and returns two descriptors: fd[0] read end, fd[1] write end. It returns 0 on success.'},
  {t:'fork(): the child gets copies of fd[0] and fd[1].',pr:'r w',ch:'r w',data:'',hw:'',os:'The child’s descriptor table is a copy, so both point to the same pipe. Your notebook: “the child is created with the same ids for the read and write”.'},
  {t:'Child closes the write end. It will only read.',pr:'r w',ch:'r',data:'',hw:'',os:'One less writer on the pipe.'},
  {t:'Parent closes the read end. It will only write.',pr:'w',ch:'r',data:'',hw:'',os:'Now the tube goes one way: parent → child.'},
  {t:'Parent writes "Hello from parent".',pr:'w',ch:'r',data:'Hello from parent',hw:'Trap into kernel mode for write().',os:'The kernel copies the bytes into the pipe buffer. If the child was waiting in read(), it wakes up.'},
  {t:'Child reads the message and prints it.',pr:'w',ch:'r',data:'',hw:'Trap into kernel mode for read().',os:'The kernel copies the bytes out, in the same order (FIFO).'},
  {t:'Parent closes fd[1]. The child’s next read() returns 0: end of file.',pr:'',ch:'r',data:'EOF',hw:'',os:'No writer is left, so the reader is told the data is over.'}];
 const draw=s=>{const x=s||{pr:'',ch:'',data:''},end=(w,on)=>`<tspan class="${on?'on':'off'}">${w}</tspan>`;$('#ppD',el).innerHTML=`<svg viewBox="0 0 360 170" class="ipc" role="img" aria-label="Pipe between parent and child"><g class="pb"><rect x="10" y="20" width="130" height="60" rx="10"/><text x="75" y="45">parent</text><text class="ns" x="75" y="66">${end('fd[0]',x.pr.includes('r'))} ${end('fd[1]',x.pr.includes('w'))}</text></g>
  <g class="pb"><rect x="220" y="20" width="130" height="60" rx="10"/><text x="285" y="45">child</text><text class="ns" x="285" y="66">${end('fd[0]',x.ch.includes('r'))} ${end('fd[1]',x.ch.includes('w'))}</text></g>
  <g class="kn"><rect x="40" y="110" width="280" height="44" rx="22"/><text x="180" y="137">${x.data?esc(x.data):'pipe buffer (in the kernel)'}</text></g></svg>`};
 player($('#ppP',el),{steps:S,draw:s=>{draw(s);$('#ppT',el).innerHTML=s?`<p class="big">${s.t}</p>${hwos(s.hw,s.os)}`:'<p class="mu">Press <b>Next step</b>. The ends that are still open are bold.</p>'}});
 $$('[data-k]',el).forEach(b=>b.onclick=()=>{$$('[data-k]',el).forEach(x=>x.classList.toggle('pri',x===b));$('#ppTwo',el).innerHTML=b.dataset.k==='1'?'<p class="note bad">Child writes A=3 and B=4 into the pipe, then calls read() for the sum. If it reads before the parent, it gets its own 3 back. Wrong answer, or both wait forever.</p>':'<p class="note ok">Pipe 1 (child → parent) carries 3 and 4. Pipe 2 (parent → child) carries the sum 7. Each pipe has one writer and one reader, so nobody reads their own data.</p>'})});

add('shm',GI,'Shared memory, Lab 2','Shared memory step by step (Lab 2: the maximum of 3 numbers)','Type three numbers and play the client and the server. Then cause a race yourself.',
()=>`<div class="lab"><div class="card"><div class="row m">${num('shA','Number 1',12,1,999)}${num('shB','Number 2',40,1,999)}${num('shC','Number 3',7,1,999)}</div><div id="shD"></div><div id="shP"></div></div><div class="card" id="shT" aria-live="polite"></div></div>
${docBox(['1. Create (shmget) Define the size and permissions (read/write). The OS provisions the segment.','2. Attach (shmat) Both communicating processes attach the created segment to their own virtual address spaces, returning a pointer.','3. Access & Modify Processes use returned pointers to read/write directly. Crucial: Requires manual user-level synchronization (e.g., semaphores) to avoid data corruption.','4. Detach (shmdt) & Remove (shmctl) Processes detach when finished. Once all detachments occur, the segment is permanently removed from the system.'],'Lecture 5, page 12')}
<div class="g2"><div class="card"><h3>From your notebook</h3><p><code>int id = shmget(1234, 4, 0666 | IPC_CREAT);</code> key 1234, size in bytes, permission 0666 = read and write for everybody. It opens the segment with this key if it exists, or creates it.</p><p><code>int *L = shmat(id, NULL, 0);</code> returns where the segment lives. Use it like an array: <code>L[0]</code>, <code>L[1]</code>…</p></div>
<div class="card"><h3>The rule break</h3>${docBox(['Normally, the OS strictly prevents processes from accessing each other\'s memory. Shared memory removes this restriction by explicit mutual agreement.'],'Lecture 5, page 11')}${ask('Your notebook calls shared memory “a place in the memory outside any process”. The slide says each process <b>attaches it to its own virtual address space</b>. Both are true in a way: the RAM is not owned by one process, but after shmat() it is inside both address spaces.')}</div></div>
<h3>Cause a race yourself</h3>
<p>Two producers both do <code>count = count + 1</code> on shared memory. For the CPU this is 3 steps: load, add, store. Press the buttons in different orders. With no synchronization the answer can be 1 instead of 2.</p>
<div class="lab"><div class="card"><div class="row m"><button class="btn pri" data-r="0">P1: next step</button><button class="btn pri" data-r="1">P2: next step</button><button class="btn" id="rcX">Start again</button></div><div id="rcD"></div></div><div class="card" id="rcT" aria-live="polite"></div></div>
${docBox(['Preemptive scheduling can result in race conditions when data are shared among several processes.'],'Lecture 7, page 9')}
${life('Your assignment (Task 5) has two producers and one consumer on shared memory. This race is exactly what can make the two producers write the same number. The slide answer is synchronization, for example a semaphore or a mutex lock (Lecture 5, pages 12 and 13).')}
<h3>Try it on Ubuntu</h3>
${cmds([['ipcs -m','A table of shared memory segments: key, shmid, owner, perms, bytes, nattch.','Your key 1234 shows as 0x000004d2 (1234 in hex). nattch = how many processes are attached.'],['ipcrm -m &lt;shmid&gt;','The segment is removed.','The same as shmctl(id, IPC_RMID, …). Use it if a crashed program left a segment behind.'],['cat /proc/&lt;pid&gt;/maps | grep SYSV','A line for the segment inside the process’s address space.','Proof that shmat() put it inside the process (topic 6).']])}`,
el=>{const st=()=>[val(el,'shA'),val(el,'shB'),val(el,'shC')];let pl;
 const steps=()=>{const[a,b,c]=st(),m=Math.max(a,b,c),z=(...d)=>d;return[
  {t:'Client: shmget(1234, 1024, 0666|IPC_CREAT).',who:'client',d:z('','','',''),hw:'',os:'The OS makes a 1024-byte segment with key 1234 and returns its id.'},
  {t:'Client: shmat() attaches it. data[3] = 0 (not ready).',who:'client',d:z('','','',0),hw:'The MMU now maps the segment’s RAM into the client’s address space.',os:'The OS adds the segment to the client’s page table and returns a pointer.'},
  {t:`Client stores the three numbers: ${a}, ${b}, ${c}.`,who:'client',d:z(a,b,c,0),hw:'Normal memory writes. No system call, no kernel.',os:'Nothing. This is why shared memory is fast.'},
  {t:'Client waits: while (data[3] == 0);',who:'client',d:z(a,b,c,0),hw:'The CPU keeps reading data[3]. This busy waiting uses CPU time.',os:'Nothing: the OS does not know the client is waiting.'},
  {t:'Server: shmget(1234, …) finds the same segment, shmat() attaches it.',who:'server',d:z(a,b,c,0),hw:'Same RAM frames, now mapped into the server too.',os:'Finds the segment by its key and maps it.'},
  {t:`Server reads data[0..2] and writes max(${a}, ${b}, ${c}) = ${m} into data[3].`,who:'server',d:z(a,b,c,m),hw:'Normal reads and writes.',os:'Nothing.'},
  {t:'Server: shmdt() and ends.',who:'server',d:z(a,b,c,m),hw:'',os:'Removes the mapping from the server only. The segment stays.'},
  {t:`Client sees data[3] = ${m}, prints it, shmdt() and shmctl(IPC_RMID).`,who:'client',d:z(a,b,c,m),hw:'',os:'The segment is removed from the system after the last detach.'}]};
 pl=player($('#shP',el),{steps,draw:s=>{const d=s?s.d:['','','',''];$('#shD',el).innerHTML=`<div class="bfr">${d.map((x,i)=>`<div class="slot ${x!==''?'on':''}"><span class="sm mu">data[${i}]</span><br>${x}</div>`).join('')}</div><p class="sm">${s?`Running now: <b>${s.who}</b>`:''}</p>`;$('#shT',el).innerHTML=s?`<p class="big">${s.t}</p>${hwos(s.hw,s.os)}`:'<p class="mu">Press <b>Next step</b>. The four boxes are the shared memory.</p>'}});
 ['shA','shB','shC'].forEach(k=>$('#'+k,el).oninput=()=>{pl.load()});
 let R;const reset=()=>{R={c:0,pc:[0,0],reg:[null,null],log:[]};drawR()};const N=['load count into a register','add 1 to the register','store the register into count'];
 const drawR=()=>{$('#rcD',el).innerHTML=`<p class="big">count = ${R.c}</p>${table(['','Next step','Its register'],[0,1].map(i=>[`P${i+1}`,R.pc[i]<3?N[R.pc[i]]:'done',R.reg[i]??'–']))}`;
  const done=R.pc[0]===3&&R.pc[1]===3;$('#rcT',el).innerHTML=(R.log.length?`<p>${R.log.slice(-3).join('<br>')}</p>`:'<p class="mu">Try P1, P1, P1, P2, P2, P2 first. Then try P1, P2, P1, P2, P1, P2.</p>')+(done?(R.c===2?'<p class="note ok">count = 2: right. One process finished before the other read.</p>':'<p class="note bad">count = 1: one update is lost. Both read 0 before either stored. This is a race condition.</p>'):'')};
 $$('[data-r]',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.r,k=R.pc[i];if(k>2)return;if(k===0)R.reg[i]=R.c;if(k===1)R.reg[i]++;if(k===2)R.c=R.reg[i];R.log.push(`P${i+1}: ${N[k]}${k===0?` (reads ${R.reg[i]})`:k===2?` (count = ${R.c})`:''}`);R.pc[i]++;drawR()});
 $('#rcX',el).onclick=reset;reset()});

DOC.push({t:'Shared memory',w:['Concept: A region of memory is established that is shared by cooperating processes.','Performance: Extremely fast; bypasses the kernel entirely after initial setup.'],src:'Lecture 5, page 4'},
 {t:'Message passing',w:['Performance: Slower (due to OS mediation) but inherently safer; ideal for distributed network environments.'],src:'Lecture 5, page 4'},
 {t:'Rendezvous',w:['Note: When both are blocking, a rendezvous occurs between sender and receiver.'],src:'Lecture 5, page 9'},
 {t:'Ordinary pipes',w:['Ordinary pipes are therefore unidirectional','Require parent-child relationship between communicating processes'],src:'Lecture 5, page 16'},
 {t:'Named pipes',w:['Communication is bidirectional','No parent-child relationship is necessary between the communicating processes'],src:'Lecture 5, page 17'});
QUIZ.push(['Which IPC model needs the kernel for every single message?',['Shared memory','Message passing','Both','Neither'],1,'Message passing goes through a queue in the kernel (Lecture 5, page 4).','ipc'],
 ['In pipe(fd), which end is for reading?',['fd[1]','fd[0]','fd[2]','both'],1,'fd[0] read end, fd[1] write end (Lecture 5, page 16).','pipes'],
 ['A bounded buffer is full. What must the producer do?',['Overwrite the oldest item','Wait','Nothing, it never waits','Kill the consumer'],1,'Lecture 5, page 14.','ipc'],
 ['Which pipe works between two processes that are not parent and child?',['Ordinary pipe','Named pipe','Neither','Both'],1,'Lecture 5, page 17.','pipes'],
 ['Which call attaches a shared memory segment to a process?',['shmget','shmat','shmdt','shmctl'],1,'Create, attach, access, detach and remove (Lecture 5, page 12).','shm']);
ASK.push({q:'Is shared memory “outside any process”?',why:'Your notebook: a place outside any process. Slide: each process attaches it to its own virtual address space.',src:'Lecture 5, page 12; your notebook'});
