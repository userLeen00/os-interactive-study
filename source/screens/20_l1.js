/* Part 1 · Lecture 1: what an OS is, storage, types of OS */
const G1='1 · Introduction to OS (L1, L2)';

DOC.push({t:'What is an operating system?',w:['“A program that acts as an intermediary between a user of a computer and the computer hardware.”'],src:'Lecture 1, page 3'},
 {t:'Operating system goals',w:['Execute user programs and make solving user problems easier','Make the computer system convenient to use','Use the computer hardware in an efficient manner'],src:'Lecture 1, page 3'},
 {t:'Computer system structure',w:['I control and coordinate the use of hardware among applications. Who am I? [Operating System]'],src:'Lecture 1, page 4'},
 {t:'Computer system organization',w:['One or more CPUs, device controllers connect through a common bus providing access to shared memory. Concurrent execution of CPUs and devices competing for memory cycles.'],src:'Lecture 1, page 6'});

/* The Print trip: one click, from the user down to the printer and back. */
const PRINT=[
 {n:['user','app'],l:['a'],t:'You press Print in Word.',hw:'The mouse controller tells the CPU about the click (an interrupt).',os:'The OS tells Word that you clicked.'},
 {n:['app','os'],l:['b'],t:'Word cannot touch the printer, so it asks the OS.',hw:'The CPU runs a trap: [[ModeBit|mode bit]] 1 → 0, now in [[KernelMode|kernel mode]].',os:'Word makes a [[SysCall|system call]] (like write). The kernel takes the request.'},
 {n:['os','drv'],l:['c'],t:'The OS gives the job to the printer driver.',hw:'',os:'The [[Driver|driver]] for this printer turns the request into commands the printer understands.'},
 {n:['drv','ctrl'],l:['d'],t:'The driver fills the controller registers.',hw:'The USB [[Controller|controller]] reads its registers: what to do and where the data is.',os:'The driver writes the request into the controller registers, then the OS lets other programs run.'},
 {n:['ctrl','bus','printer'],l:['e','f'],t:'The data travels to the printer.',hw:'The controller moves the data over the [[Bus|bus]] and the USB cable. The CPU is free for other work.',os:''},
 {n:['ctrl','cpu'],l:['g'],t:'The printer is done: ding!',hw:'The controller sends an [[Interrupt|interrupt]] to the CPU.',os:'The [[ISR|interrupt handler]] in the kernel sees the job is done.'},
 {n:['os','app','user'],l:['b','a'],t:'Word shows: printed.',hw:'Mode bit 0 → 1: back to user mode.',os:'The kernel returns the answer to Word. Word tells you.'}];

add('layers',G1,'The 4 layers + Print trip','The 4 layers, and one click on Print','Press a layer to answer its riddle. Then follow one click on Print all the way down to the printer.',
()=>`<div class="g2"><div class="card"><h3>Who am I?</h3><div id="lyMap"></div><div id="lyInfo" class="note">Press a layer.</div></div>
<div class="card"><h3>The definition</h3>${docBox(['“A program that acts as an intermediary between a user of a computer and the computer hardware.”'],'Lecture 1, page 3')}
<p>In short: <b>users never touch the hardware.</b> The OS stands in the middle.</p>${rest('Customers never walk into the kitchen. They tell the manager, and the manager deals with the chef and the oven.')}
<h4>Its three goals</h4>${docBox(['Execute user programs and make solving user problems easier','Make the computer system convenient to use','Use the computer hardware in an efficient manner'],'Lecture 1, page 3')}</div></div>
<h3>Follow one click on Print</h3><p class="sub">The slide asks: “trace the path the command takes through this hub to reach the printer.” (Lecture 1, page 2)</p>
<div class="lab"><div class="card"><div id="lyTrip"></div><div id="lyPl"></div></div><div class="card" id="lyStep"></div></div>`,
el=>{const R={user:['Users','I am people, machines, or other computers. Who am I? [Users]'],app:['Application programs','I define how system resources are used (Word processors, browsers, games). Who am I? [Application Programs]'],
  os:['Operating system','I control and coordinate the use of hardware among applications. Who am I? [Operating System]'],hw:['Hardware','I provide the basic computing resources like the CPU, memory, and I/0. Who am I? [Hardware]']};
 boxes($('#lyMap',el),{w:340,h:250,label:'The four layers',nodes:{user:{x:20,y:8,w:300,h:50,k:'state',t:'Users'},app:{x:20,y:68,w:300,h:50,k:'state',t:'Application programs'},os:{x:20,y:128,w:300,h:50,k:'os',t:'Operating system'},hw:{x:20,y:188,w:300,h:50,k:'hw',t:'Hardware',s:'CPU, memory, I/O devices'}},
  pick:k=>$('#lyInfo',el).innerHTML=`<b>${R[k][0]}</b>${docBox([R[k][1]],'Lecture 1, page 4')}<span class="sm">Notice: users never touch the hardware layer directly (Lecture 1, page 5). The “I/0” is written like this on the slide; it means I/O.</span>`});
 const N={user:{x:10,y:10,w:110,h:50,k:'state',t:'You'},app:{x:140,y:10,w:120,h:50,k:'state',t:'Word'},os:{x:280,y:10,w:150,h:50,k:'os',t:'Kernel'},drv:{x:450,y:10,w:140,h:50,k:'os',t:'Printer driver'},
  cpu:{x:10,y:110,w:110,h:50,k:'hw',t:'CPU'},bus:{x:140,y:110,w:290,h:50,k:'hw',t:'System bus'},ctrl:{x:450,y:110,w:140,h:50,k:'hw',t:'USB controller'},printer:{x:450,y:200,w:140,h:50,k:'hw',t:'Printer'}};
 const m=boxes($('#lyTrip',el),{w:600,h:260,label:'The trip of a Print click',nodes:N,links:{a:['user','app'],b:['app','os'],c:['os','drv'],d:['drv','ctrl'],e:['ctrl','bus'],f:['ctrl','printer'],g:['ctrl','cpu']},
  phone:{w:340,h:330,at:{user:[10,10,100,46],app:[120,10,100,46],os:[230,10,100,46],drv:[230,90,100,46],cpu:[10,170,100,46],bus:[120,170,100,46],ctrl:[230,170,100,46],printer:[230,260,100,46]}}});
 player($('#lyPl',el),{steps:PRINT,next:'Next step',draw:(s,i)=>{if(i<0){m.light([],[]);$('#lyStep',el).innerHTML='<h3>Press “Next step”</h3><p>Seven steps, from your finger to the paper.</p>';return}
  m.light(s.n,s.l);$('#lyStep',el).innerHTML=`<h3>${i+1}. ${fmt(s.t)}</h3>${hwos(s.hw,s.os)}`}})});

/* Storage pyramid */
const STORE=[
 {k:'reg',t:'Registers',w:'inside the CPU',r:'The chef’s hands',v:1,sp:'under 1 ns',sz:'bytes',who:'hw',m:'Hardware (the CPU itself).',n:'Primary storage'},
 {k:'cache',t:'Cache',w:'on the CPU chip',r:'The counter',v:1,sp:'about 1 to 10 ns',sz:'KB to MB',who:'hw',m:'Hardware fills it by itself.',n:'Primary storage'},
 {k:'ram',t:'Main memory (RAM)',w:'on the board, through the bus',r:'The fridge',v:1,sp:'about 10 to 100 ns',sz:'GB',who:'os',m:'The OS decides which process lives where.',n:'Primary storage'},
 {k:'nvm',t:'Nonvolatile memory (SSD)',w:'through a controller',r:'The cupboard',v:0,sp:'about 0.1 ms',sz:'hundreds of GB',who:'os',m:'The OS, through a driver and the file system.',n:'Secondary storage'},
 {k:'hdd',t:'Hard-disk drives',w:'through a controller',r:'The storeroom',v:0,sp:'about 10 ms',sz:'TB',who:'os',m:'The OS, through a driver and the file system.',n:'Secondary storage'},
 {k:'opt',t:'Optical disk',w:'outside',r:'The basement',v:0,sp:'slower',sz:'GB per disk',who:'os',m:'The OS, when you insert it.',n:'Tertiary storage'},
 {k:'tape',t:'Magnetic tapes',w:'outside',r:'The warehouse in another city',v:0,sp:'slowest (seconds)',sz:'huge',who:'os',m:'Backup software and the OS.',n:'Tertiary storage'}];

add('storage',G1,'Storage pyramid','Where data lives: the storage pyramid','Up = small, fast, expensive and lost at power off. Down = big, slow and kept. Press a level.',
()=>`<div class="lab"><div class="card"><div id="soPyr"></div></div><div class="card" id="soInfo"><h3>Press a level</h3><p>Start at the top.</p></div></div>
${docBox(['A computer’s storage structure is a hierarchy with different levels, each optimized for specific purposes.','The operating system (OS) acts as the intermediary, managing data flow between these storage levels and the programs running on the computer.'],'Lecture 1, page 7')}
<h3>Play: where does it go?</h3><div id="soGame"></div>
<h3>Your notebook said</h3>
${ask('Your notebook (Memory Management part 1) says: “Cache includes levels 1-3 (1 is the largest)”. In most computers it is the other way: L1 is the <b>smallest and fastest</b>, L3 is the largest. Ask which one the doctor meant.')}
${ask('Your notebook says: “The current running processes are in cache (moved by the OS)”. Your slides say the OS manages RAM; the cache is filled by the hardware with copies of bytes, not whole processes. Ask the doctor what she meant.')}
${extra('The speed numbers (ns, ms) are typical values, not from your slides. Lecture 10 uses 10 ns for memory, and Lecture 12 uses 10 ms for a page fault, which is about one disk read.')}`,
el=>{const W=340,H=334;let s=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Storage pyramid" class="pyr" style="max-width:520px;margin:auto">`;
 STORE.forEach((x,i)=>{const y=8+i*42,half=44+i*18,c=x.v?'pv':'pn';s+=`<g class="pl ${c}" data-i="${i}" tabindex="0" role="button"><path d="M${W/2-half} ${y+38}L${W/2-half+8} ${y}L${W/2+half-8} ${y}L${W/2+half} ${y+38}Z"/><text x="${W/2}" y="${y+24}">${x.t}</text></g>`});
 s+=`<text x="8" y="22" class="ax">fast</text><text x="8" y="${H-12}" class="ax">slow</text><text x="${W-8}" y="22" class="ax" text-anchor="end">small</text><text x="${W-8}" y="${H-12}" class="ax" text-anchor="end">big</text></svg><p class="sm mu">Blue = volatile (lost at power off). White = nonvolatile (kept).</p>`;
 $('#soPyr',el).innerHTML=s;
 const show=i=>{const x=STORE[i];$$('.pl',el).forEach(g=>g.classList.toggle('on',+g.dataset.i===i));
  $('#soInfo',el).innerHTML=`<h3>${x.t}</h3>${rest(x.r)}${table(['',''],[['Where',x.w],['Speed',x.sp],['Size',x.sz],['After power off',x.v?'<b>lost</b> ([[Volatile|volatile]])':'kept (nonvolatile)'],['Group',x.n],['Who manages it',`<span class="tag k-${x.who}">${KINDS[x.who].n}</span> ${x.m}`]])}`};
 $$('.pl',el).forEach(g=>{g.onclick=()=>show(+g.dataset.i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+g.dataset.i)}}});
 pickGame($('#soGame',el),STORE.map(x=>x.t),[
  ['An open Word document you are typing in right now',2,'Main memory. A running program and its data are in RAM. (The slide’s own answer, Lecture 1, page 8.)'],
  ['Old family photos from 10 years ago, for backup',6,'Optical disk or magnetic tape: cheap, slow, kept for years. (Slide answer: optical disk or magnetic tape.)'],
  ['The number the CPU is adding at this moment',0,'Registers: inside the CPU, the fastest place.'],
  ['The Ubuntu files, so they are still there tomorrow',3,'Nonvolatile memory (SSD): kept when power is off. A hard disk would also be right.'],
  ['A copy of the bytes the CPU used a moment ago',1,'Cache. The hardware keeps it by itself.']],'Where does it go?')});

/* Types of OS */
const TYPES=[['Batch','Processes a batch job without user interaction. Used for repetitive tasks.','IBM OS/360','Payroll processing'],
 ['Multiprogramming','Keeps the CPU busy by running programs while others wait for I/0.','Unix and Windows','Maximizing CPU efficiency'],
 ['Multiprocessing','Takes advantage of multiple CPUs to distribute tasks and improve performance.','Windows Server 2019','Databases, web servers'],
 ['Time-sharing','Allows multiple users to share a single CPU by rapidly switching, creating the illusion of simultaneous use.','MULTICS',''],
 ['Real-time (RTOS)','Prioritizes strict response times for time-critical applications.','industrial control, medical devices',''],
 ['Distributed','Spans multiple computers, appearing as a single system to users. Scalable for big data.','Apache Hadoop',''],
 ['Network (NOS)','Manages network resources like file sharing, security, and user access.','Windows Server',''],
 ['Mobile','Designed for smartphones and tablets, providing a touch-friendly interface optimized for mobile hardware.','Android OS','']];

add('types',G1,'Types of OS','Types of operating systems','Two ways to sort them: by how many tasks and users (a 2 × 2 box), and by what they are built for (8 types).',
()=>`<div class="g2"><div class="card"><h3>Tasks and users</h3><div id="tyMx"></div><div id="tyMi" class="note">Press a square.</div></div>
<div class="card"><h3>The 8 types by job</h3><div class="ga sm">${TYPES.map(t=>`<div class="tyc"><b>${t[0]}</b><div>${t[1]}</div><div class="mu">e.g. ${t[2]}${t[3]?` · best for: ${t[3]}`:''}</div></div>`).join('')}</div>
<p class="sm mu">Sentences copied from Lecture 1, pages 10 to 13.</p></div></div>
<div class="g2"><div class="card"><h3>Spot the difference</h3><p><b>Multiprocessing</b> = many physical brains (CPUs).<br><b>Time-sharing</b> = one very fast brain pretending to be many.</p><p class="sm mu">Lecture 1, page 11</p>${rest('Multiprocessing: three chefs. Time-sharing: one chef running between three tables so fast that each table thinks he only cooks for them.')}</div>
<div class="card"><h3>Play: match the use case</h3><div id="tyGame"></div></div></div>`,
el=>{const Q=[['Single-user, single-tasking','Handle one program at a time. Rare today.','MS-DOS'],['Single-user, multi-tasking','Run multiple programs concurrently.','Windows 10, MacOS'],['Multi-user, single-tasking','Not shown on the slide.',''],['Multi-user, multi-tasking','Allows multiple users to access the system simultaneously, server environments.','Ubuntu']];
 let s=`<svg viewBox="0 0 340 250" class="mx" role="group" aria-label="Tasks and users"><text x="205" y="16" class="ax" text-anchor="middle">single-tasking · multi-tasking</text><text x="12" y="140" class="ax" transform="rotate(-90 12 140)" text-anchor="middle">single-user · multi-user</text>`;
 Q.forEach((q,i)=>{const x=40+(i%2)*150,y=26+Math.floor(i/2)*110;s+=`<g class="mxc${i==2?' empty':''}" data-i="${i}" tabindex="0" role="button"><rect x="${x}" y="${y}" width="140" height="100" rx="10"/><text x="${x+70}" y="${y+46}">${q[2]||'?'}</text><text x="${x+70}" y="${y+66}" class="ns">${i==1?'your laptop':''}</text></g>`});
 $('#tyMx',el).innerHTML=s+'</svg>';
 $$('.mxc',el).forEach(g=>{const f=()=>{const q=Q[g.dataset.i];$$('.mxc',el).forEach(x=>x.classList.toggle('on',x===g));$('#tyMi',el).innerHTML=`<b>${q[0]}</b><br>${q[1]}${q[2]?` (e.g. ${q[2]})`:''}${g.dataset.i==='1'?'<br><span class="sm">The slide’s answer for your laptop: multi-tasking, single-user.</span>':''}<div class="sm mu">Lecture 1, page 9</div>`};g.onclick=f;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
 pickGame($('#tyGame',el),TYPES.map(t=>t[0]),[['Everyday smartphone',7,'Mobile. (Slide answer, Lecture 1, page 14.)'],['Massive web server farm',2,'Multiprocessing: many CPUs. (Slide answer.)'],['Airplane autopilot',4,'Real-time: it must answer in time, always. (Slide answer.)'],
  ['A medical pacemaker',4,'You need the strict time guarantees of an RTOS. (Lecture 1, page 12.)'],['Monthly payroll for 5,000 workers, no user watching',0,'Batch: the same job again and again, with no user.'],['Hadoop spread over 100 computers that look like one',5,'Distributed.']],'Which type?')});
