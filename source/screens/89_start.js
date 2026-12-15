/* Start here: the whole computer as one drawing, and the restaurant picture from her notes. */
const START_INFO={
  user:{t:'You, the user',r:'The customer.',hw:'',os:'Gives you a way to talk to the computer: a GUI, a touch screen or a command line.',l:'Lecture 1, page 4',go:[['layers','The 4 layers']]},
  app:{t:'Application programs',r:'A customer’s order.',hw:'',os:'Loads the app into RAM, runs it in [[UserMode|user mode]], and does the hard work for it when it makes a [[SysCall|system call]].',l:'Lecture 1, page 4; Lecture 2, page 19',go:[['process','Processes'],['fork','fork()'],['modes','User mode and system calls']]},
  os:{t:'The operating system (its kernel)',r:'The manager. Customers never walk into the kitchen: the manager does it for them.',hw:'The CPU runs the kernel code in [[KernelMode|kernel mode]] (mode bit = 0).',os:'Shares the CPU, memory and devices between programs, and protects them from each other.',l:'Lecture 1, page 3; Lecture 2, pages 5 and 18',go:[['layers','What an OS is'],['structures','How it is built'],['services','What it does for you']]},
  cpu:{t:'CPU and its registers',r:'The one chef. The registers are the chef’s two hands.',hw:'Runs one instruction after another. Checks for interrupts between instructions. Keeps the [[ModeBit|mode bit]].',os:'Decides which program the CPU runs next (CPU scheduling, Lectures 7 and 8).',l:'Lecture 1, page 6; Lecture 3, page 7',go:[['sched','Scheduling simulator'],['bursts','Who gets the CPU?'],['interrupts','How the CPU is interrupted']]},
  mmu:{t:'MMU and TLB',r:'The waiter who turns the table number into the real place in the kitchen.',hw:'Turns every address a program uses into a real RAM address. The [[TLB]] keeps the latest answers.',os:'Fills the tables the MMU reads (page tables) and handles the mistakes it reports (page faults).',l:'Lecture 9, page 12; Lecture 10, page 10',go:[['paging','Paging'],['tlb','The TLB']]},
  cache:{t:'Cache',r:'The counter next to the chef.',hw:'Keeps copies of bytes used lately, by itself. No OS code is needed for this.',os:'Nothing directly. The OS does not put processes in the cache.',l:'Lecture 1, page 8',go:[['storage','Storage pyramid']]},
  ram:{t:'RAM (main memory)',r:'The fridge: big, close, but it empties when the power goes.',hw:'Keeps bytes. The CPU can read it directly. Volatile.',os:'Decides where each process lives in RAM, and keeps the kernel there all the time.',l:'Lecture 1, page 8; Lecture 2, page 18',go:[['binding','Base and limit'],['fit','First, best, worst fit'],['storage','Storage pyramid']]},
  bus:{t:'System bus',r:'The corridor everybody uses.',hw:'Carries addresses, data and control signals between the CPU, RAM and controllers. Devices compete for it.',os:'',l:'Lecture 1, page 6',go:[['layers','The Print trip']]},
  ctrl:{t:'Device controllers',r:'The oven, with its own timer and bell.',hw:'Each one runs one type of device, with its own buffer and registers. It can send an [[Interrupt|interrupt]] or do [[DMA]].',os:'A [[Driver|driver]] for each controller fills its registers with requests.',l:'Lecture 3, pages 3 and 4',go:[['io','Driver and controller'],['race','Polling, interrupts, DMA']]},
  devs:{t:'Devices',r:'The customers’ tables and the delivery van.',hw:'Keyboard, mouse, monitor, printer, network. Much slower than the CPU.',os:'Users may not control devices directly. The OS does all I/O for them.',l:'Lecture 2, page 16; Lecture 3, page 5',go:[['race','Why devices are a problem']]},
  disk:{t:'Disk (HDD or SSD)',r:'The storeroom: huge, but far away.',hw:'Keeps files and programs when the power is off. Much slower than RAM.',os:'Keeps the file system, loads programs into RAM, and (later) keeps pages that do not fit in RAM.',l:'Lecture 1, page 8',go:[['vmidea','Virtual memory'],['fault','A page fault'],['storage','Storage pyramid'],['boot','Power on']]},
};

add('start','Big picture (read later)','The whole computer','The whole computer, as a restaurant','Press any part of the machine. You see what it is, what the hardware does and what the OS does.',
()=>`<div class="lab"><div class="card"><div id="stMap"></div><p class="sm mu">Blue = hardware. Orange = the OS. Pink = you and your programs.</p></div><div class="card" id="stInfo"><h3>Press a box</h3><p>Start with the orange one: the operating system.</p>${rest('The computer is a restaurant. The OS is the manager. Programs are customers. The CPU is the one and only chef.')}</div></div>
<h3>The restaurant, the whole picture</h3>
${table(['Restaurant','Computer','Where in the course'],[
 ['Manager','[[OS]]','Lectures 1 and 2'],['A customer’s order','[[Process|a process]]','Lecture 4'],['The one chef','[[CPU]]','Lectures 7 and 8 (who cooks next)'],
 ['Counter, fridge, storeroom','[[Cache]], [[RAM]], [[Disk]]','Lecture 1, Lectures 9 to 12'],['Waiter carrying an order to the kitchen','[[SysCall|system call]]','Lecture 2'],
 ['Oven bell (ding)','[[Interrupt]]','Lecture 3'],['Customers passing notes','IPC','Lecture 5']])}
<p class="sm mu">This picture is from your own study notes, so it stays the same on every screen.</p>
<h3>What is in this page</h3>
${table(['Part','Lectures','Ready?'],[
 ['Start here, word families','all','<button class="ph-b" onclick="go(\'families\')">Open</button>'],
 ['1 · Introduction to OS: layers, storage, types, modes, structures, services','Lectures 1 and 2','<button class="ph-b" onclick="go(\'layers\')">Open</button>'],
 ['2 · I/O management: boot, drivers, polling, interrupts, DMA','Lecture 3','<button class="ph-b" onclick="go(\'boot\')">Open</button>'],
 ['3 · Process management: PCB, states, fork, zombie, orphan','Lecture 4, Lab 1','<button class="ph-b" onclick="go(\'process\')">Open</button>'],
 ['4 · Interprocess communication: messages, pipes, shared memory','Lecture 5, Lab 2','<button class="ph-b" onclick="go(\'ipc\')">Open</button>'],
 ['5 · CPU scheduling: simulator, compare, MLFQ','Lectures 7 and 8, scheduling lab','<button class="ph-b" onclick="go(\'sched\')">Open</button>'],
 ['6 · Memory management: binding, fits, paging, TLB, big page tables, swapping','Lectures 9 to 11','<button class="ph-b" onclick="go(\'binding\')">Open</button>'],
 ['7 · Virtual memory: demand paging, page fault, replacement, Ubuntu','Lecture 12, virtual memory lab','<button class="ph-b" onclick="go(\'vmidea\')">Open</button>'],
 ['Check yourself: words, doctor, quiz, ask','all','<button class="ph-b" onclick="go(\'words\')">Open</button>']])}`,
el=>{const N={user:{x:20,y:14,w:140,h:54,k:'state',t:'You',s:'the user'},app:{x:180,y:14,w:170,h:54,k:'state',t:'Apps',s:'Word, browser'},devs:{x:540,y:14,w:140,h:54,k:'hw',t:'Devices',s:'keyboard, printer'},
  os:{x:20,y:92,w:660,h:54,k:'os',t:'Operating system (kernel)',s:'lives in RAM, runs in kernel mode'},
  cpu:{x:20,y:180,w:130,h:70,k:'hw',t:'CPU',s:'the chef · registers'},mmu:{x:165,y:180,w:110,h:70,k:'hw',t:'MMU + TLB',s:'address helper'},cache:{x:290,y:180,w:100,h:70,k:'hw',t:'Cache',s:'counter'},
  ram:{x:405,y:180,w:120,h:70,k:'hw',t:'RAM',s:'fridge'},ctrl:{x:540,y:180,w:140,h:70,k:'hw',t:'Controllers',s:'oven + bell'},
  bus:{x:20,y:290,w:505,h:40,k:'hw',t:'System bus',s:''},disk:{x:540,y:280,w:140,h:60,k:'hw',t:'Disk',s:'storeroom'}};
 const m=boxes($('#stMap',el),{w:700,h:350,label:'The parts of a computer',nodes:N,
  links:{a:['user','app'],b:['app','os'],c:['os','cpu'],d:['cpu','mmu'],e:['mmu','cache'],f:['cache','ram'],g:['ram','bus'],h:['ctrl','bus'],i:['ctrl','disk'],j:['ctrl','devs'],k:['os','ctrl']},
  phone:{w:340,h:470,at:{user:[10,10,150,46],app:[180,10,150,46],os:[10,70,320,46],cpu:[10,135,150,56],mmu:[180,135,150,56],cache:[10,205,150,56],ram:[180,205,150,56],bus:[10,275,320,40],ctrl:[10,330,150,56],devs:[180,330,150,56],disk:[10,400,150,56]}},
  pick:k=>{const d=START_INFO[k];$('#stInfo',el).innerHTML=`<h3>${d.t}</h3>${rest(d.r)}${hwos(d.hw,d.os)}<p class="sm mu">${d.l}</p><div class="row">${d.go.map(g=>`<button class="btn pri" onclick="go('${g[0]}')">${g[1]}</button>`).join('')}</div>`}});
 m.light(['os'],[])});

add('families','Big picture (read later)','Word families','Six families of words','OS words look alike. Each word belongs to one family, and the family has one colour on every screen.',
()=>`<div class="ga">${Object.entries(KINDS).map(([k,v])=>`<div class="card kcard k-${k}"><div class="q">${v.n}</div><p>${v.d}</p><p class="sm"><b>Ask:</b> ${v.q}</p></div>`).join('')}</div>
<h3>Play: which family?</h3><div id="faGame"></div>
<p class="sm mu">Hover a coloured word anywhere on the page to see its meaning. Press it to open the list of all words.</p>`,
el=>sorter($('#faGame',el),['hw','os','call','alg','meas','state'],[
 ['CPU','hw','A chip you can touch.'],['Kernel','os','Code: the core of the OS.'],['fork()','call','You write it in C. It is a system call.'],
 ['Polling','alg','A way of choosing what to do: ask again and again.'],['Interrupt vector table','os','A list the OS keeps in memory.'],
 ['User mode','state','A mode the CPU is in, not a thing.'],['Access time','meas','You can measure it, for example 10 ns.'],
 ['DMA controller','hw','A chip on the board.'],['printf','call','A C function. Inside, it makes a system call.'],['Device driver','os','Software for one controller.'],
 ['Microkernel','state','A kind of OS structure.'],['Mode bit','hw','One real bit inside the CPU.']]));
