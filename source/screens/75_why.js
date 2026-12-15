/* Why each memory idea exists: the problem it solves. Hover or tap explanations (TIPS) and two screens. */
const TIPS={
 cpu:['CPU','Runs the instructions, one at a time.','It can only work on data that is in registers, cache or RAM, never directly on the disk.','Hardware'],
 logical:['Logical address','The address your program uses. It starts at 0.','The program is written before anyone knows where it will sit in RAM. So it uses its own numbering.','Made by the CPU'],
 physical:['Physical address','The real position in the RAM chip.','RAM can only be read by its real position.','Made by the MMU'],
 mmu:['MMU','A circuit in the CPU that turns a logical address into a physical one.','Every single memory access needs this translation. Software would be far too slow.','Hardware. The OS only gives it the table.'],
 base:['Relocation (base) register','The real address where this process starts. It is added to the logical address.','The OS can put the process anywhere, or move it, without changing the program.','OS sets it, MMU uses it'],
 limit:['Limit check','Is the logical address smaller than the size of the process?','Without it one program could read or destroy another program, or the OS.','OS sets it, hardware checks it'],
 page:['Page','A fixed-size piece of a program.','The program no longer needs one big continuous hole. Its pieces can go in any free places.','The OS manages it'],
 frame:['Frame','A piece of RAM, exactly the size of a page.','Same size means any page fits any free frame, so no useless small holes are left between processes.','A place in the RAM hardware'],
 pnum:['Page number (p)','The high bits of the logical address: WHICH page.','It is the row to look up in the page table.','The MMU cuts it out'],
 offset:['Offset (d)','The low bits of the address: WHICH byte inside the page.','The page table only says where the whole page is. The offset finds your byte in it. It does not change, because a page and a frame have the same size.','Copied unchanged by the MMU'],
 fnum:['Frame number (f)','WHICH frame in RAM holds the page.','It replaces the page number. Then f and d together are the physical address.','Read from the page table'],
 ptable:['Page table','A list: page number → frame number. One per process.','Pages are scattered in RAM. Without this list nobody could find them.','OS writes it, MMU reads it'],
 valid:['Valid bit','1 = the page is in RAM. 0 = it is not.','It lets a program run with only part of itself in RAM. A 0 makes the hardware call the OS.','OS sets it, MMU checks it'],
 tlb:['TLB','A tiny fast memory in the CPU that keeps the latest page → frame answers.','The page table is in RAM, so without the TLB every access would go to RAM twice.','Hardware. The OS flushes it on a switch.'],
 p1:['p1: outer index','Picks one entry of the outer table.','It tells which small piece of the page table to use, so the other pieces need not exist.','The MMU uses it'],
 p2:['p2: inner index','Picks one entry inside that inner table.','That entry holds the frame number.','The MMU uses it'],
 ram:['RAM','Main memory. All processes that run must be here (at least the pages they use).','It is fast but small, so it has to be shared carefully.','Hardware'],
 disk:['Disk (backing store)','Large, slow storage.','It keeps the pages that do not fit in RAM or are not needed now.','Hardware'],
 os:['OS kernel','The part of the OS that manages memory.','It makes the decisions: which frame, which page leaves. Hardware only follows the table.','Software'],
 hole:['Hole','Free RAM between processes.','Many small holes can add up to enough memory that no process can use. Paging exists to fix this.','The OS keeps a list of them']};
/* put tp('mmu') inside a tag to give it an explanation on hover or tap */
const tp=(k,now)=>` data-tip="${k}"${now?` data-now="${esc(now)}"`:''} tabindex="0"`;

/* the same "why" for the coloured words */
Object.entries({
 Logical:'A program cannot know where it will be put in RAM, so it counts from 0.',Physical:'The RAM chip only understands real positions.',
 Relocation:'So the OS can place or move a process without changing its code.',Limit:'So one process cannot touch the memory of another.',
 Binding:'Someone has to decide the real address. Deciding late lets the OS move the process.',MMU:'Translation happens on every access, so it must be done by hardware.',
 Page:'So a program does not need one continuous block of RAM.',Frame:'Same size as a page, so any page fits any free frame.',
 Offset:'The table gives only where the page is. The offset says which byte in it.',PageTable:'Pages are scattered, so someone must remember where each one is.',
 TLB:'So most accesses do not pay a second trip to RAM for the page table.',PTBR:'So the MMU knows which process’s table to read.',
 ValidBit:'So the hardware notices a missing page and calls the OS.',InternalFrag:'It is the price of fixed-size pieces.',ExternalFrag:'It is the problem that paging removes.',
 Compaction:'It joins the holes, but copying is slow.',Hierarchical:'One flat table can be 4 MB per process. Only the needed pieces are kept.',
 Swapping:'To make room when RAM is full.',Backing:'A place for what does not fit in RAM.',VM:'Programs can be bigger than RAM, and more of them fit at once.',
 DemandPaging:'Do not waste RAM on parts that are never used.',PageFault:'It is how the OS learns that a page must be brought in now.',
 Victim:'RAM is full, so one page has to leave before a new one comes.'
}).forEach(([k,w])=>{if(TERMS[k])TERMS[k].w=w});

/* [problem, fix, without it, hardware, OS, slides, screen] */
const WHY=[
 ['Many programs must be in RAM together. While one waits for the disk, another uses the CPU.','<b>Memory management</b>: the OS decides who gets which part of RAM.','Only one program at a time, and the CPU waits.','RAM holds the programs.','Keeps track of free and used memory.','Lecture 9, page 4','binding'],
 ['A program does not know where in RAM it will be put.','<b>Logical addresses</b> (from 0) and the <b>MMU</b>, which turns them into physical ones.','Each program would work only at one fixed place.','The MMU translates every access.','Sets the values the MMU uses.','Lecture 9, pages 7 to 13','binding'],
 ['A buggy program could write over another program or the OS.','<b>Base and limit</b> (later: a valid bit per page).','One crash could break the whole machine.','Checks every address and traps.','Loads the limit at each context switch. Ends the bad process.','Lecture 9, page 17','binding'],
 ['Programs have different sizes and come and go, so RAM fills with small holes.','First, best or worst fit; compaction.','Enough free memory in total, but the program still does not fit.','Copies bytes if compacting.','Chooses the hole.','Lecture 9, pages 21 to 26','fit'],
 ['Fitting and moving whole programs is slow and wasteful.','<b>Paging</b>: cut programs into pages and RAM into frames of the same size.','Holes stay, or everything must be moved again and again.','The MMU splits the address.','Keeps the list of free frames.','Lecture 10, pages 4 to 9','paging'],
 ['Now the pieces are scattered. Where is each one?','A <b>page table</b>. The address is read as page number + offset.','The bytes of the program could not be found.','Reads the table.','Builds one table per process.','Lecture 10, pages 5 to 8','paging'],
 ['The table is in RAM, so every access now needs two trips to RAM.','The <b>TLB</b> remembers recent answers.','Memory would be about half as fast.','Looks in the TLB first.','Flushes it on a process switch.','Lecture 10, pages 10 to 14','tlb'],
 ['The table itself gets huge (4 MB per process).','<b>Multilevel</b>, hashed or inverted page tables.','Too much RAM spent just on tables.','Walks the levels.','Creates only the pieces in use.','Lecture 11, pages 2 to 14','bigpt'],
 ['RAM is full.','<b>Swapping</b>: move something out to the disk.','No new process can start.','The disk moves the bytes.','Chooses who goes out.','Lecture 11, pages 15 to 20','swap'],
 ['A program can be bigger than RAM, and it never uses all of itself at once.','<b>Virtual memory</b> with demand paging: load a page only when it is used.','Big programs would not run, and few programs would fit.','The valid bit; a trap when it is 0.','Brings the page from disk into a RAM frame.','Lecture 12, pages 2 to 5','vmidea'],
 ['The program touches a page that is not in RAM.','A <b>page fault</b>. That process waits and another one runs.','The program could not continue.','MMU traps; disk interrupts when done.','Loads the page and restarts the instruction.','Lecture 12, pages 7 to 11','fault'],
 ['A page must come in but no frame is free.','<b>Page replacement</b>: FIFO, LRU, OPT.','No way to bring the page in.','Can mark which pages were used.','Picks the victim.','Lecture 12, pages 13 to 21','replace']];

add('why','6 · Memory management (L9 to L11)','Why do we need it?','Why do we need all of this?','Each idea in Lectures 9 to 12 exists to fix one problem, and the fix often creates the next problem. Press them in order. Point at or tap any box to see why it is there.',
()=>`<div class="card"><h3>The whole path of one address</h3>
<div class="chain">${[['cpu','CPU','runs your program'],['logical','logical address','page p + offset d'],['tlb','TLB','recent answers'],['ptable','page table','page → frame'],['physical','physical address','frame f + offset d'],['ram','RAM','the real byte']].map(([k,a,b],i)=>`${i?'<i>→</i>':''}<div${tp(k)}><b>${a}</b><small>${b}</small></div>`).join('')}</div>
<div class="chain"><div${tp('mmu')}><b>MMU</b><small>does the middle part, in hardware</small></div><div${tp('os')}><b>OS</b><small>fills the page table</small></div><div${tp('disk')}><b>disk</b><small>pages not in RAM</small></div></div></div>
<h3>The story: problem, then fix</h3>
<div class="row m" id="whB"></div><div class="card" id="whC" aria-live="polite"></div>
<h3>Do we really need the MMU?</h3>
<div class="card"><p><b>Yes.</b> A program reads memory billions of times. If the OS translated each address in software, every access would cost many extra instructions. The MMU does it in hardware, and also stops addresses that are not allowed.</p></div>
<h3>What each part of the slides is for</h3>
${table(['Slides','Part','The question it answers'],[
 ['Lecture 9, p. 5 and 14','Linking and loading','How does code get into memory, and only when needed?'],['Lecture 9, p. 7 to 13','Address binding, MMU','When and by whom is the real address decided?'],['Lecture 9, p. 15 to 26','Contiguous allocation, fragmentation','Where do we put a whole process, and what is wasted?'],
 ['Lecture 10, p. 4 to 9','Paging','How can a process be in pieces?'],['Lecture 10, p. 10 to 14','TLB and EAT','How do we make the page table fast?'],['Lecture 10, p. 15 and 16','Protection, valid bit','How do we stop illegal access?'],
 ['Lecture 11, p. 2 to 14','Page table structures','How do we keep the table small?'],['Lecture 11, p. 15 to 20','Swapping','What if RAM is full?'],
 ['Lecture 12, p. 2 to 11','Demand paging, page fault','How can a program run when only part of it is in RAM?'],['Lecture 12, p. 13 to 21','Page replacement','Which page should leave?']])}`,
el=>{let i=0;const show=()=>{const w=WHY[i];$$('#whB button',el).forEach((b,k)=>b.classList.toggle('on',k===i));
  $('#whC',el).innerHTML=`<p class="sm mu">${i+1} of ${WHY.length} · ${w[5]}</p><p class="big">Problem: ${w[0]}</p><p><b>Fix:</b> ${w[1]}</p><p><b>Without it:</b> ${w[2]}</p>${hwos(w[3],w[4])}<div class="row m"><button class="btn" data-go="${w[6]}">Open its screen</button>${i<WHY.length-1?'<button class="btn pri" data-nx>Next problem</button>':''}</div>`;
  $('[data-go]',el).onclick=()=>go(w[6]);const n=$('[data-nx]',el);n&&(n.onclick=()=>{i++;show()})};
 $('#whB',el).innerHTML=WHY.map((w,k)=>`<button class="btn" data-i="${k}" aria-label="Problem ${k+1}">${k+1}</button>`).join('');$$('#whB button',el).forEach(b=>b.onclick=()=>{i=+b.dataset.i;show()});show()});

add('offset','6 · Memory management (L9 to L11)','Pages, frames, offset: see it','Pages, frames and the offset, byte by byte','The slide example (Lecture 10, page 8): a program of 16 bytes, pages of 4 bytes, RAM of 32 bytes. Press a letter. Point at or tap any part to see why it is there.',
()=>`<div class="ofw"><div class="card"><h4${tp('logical')}>The program (logical)</h4><div id="ofL"></div></div><div class="card"><h4${tp('ptable')}>Page table</h4><div id="ofT"></div></div><div class="card"><h4${tp('ram')}>RAM (physical)</h4><div id="ofR"></div></div></div>
<div class="card" id="ofX" aria-live="polite"></div>
<div class="g2"><div class="card"><h3>Page and frame</h3><p>A <b>page</b> is a piece of the program. A <b>frame</b> is a place in RAM of the same size. A page is put into a frame, like a photo into a slot of the same size in an album.</p></div>
<div class="card"><h3>What is the offset for?</h3><p>The page table moves whole pages, not single bytes. So you need: <b>which page</b> (p), then <b>how far inside it</b> (d). The page changes to a frame. The distance inside stays the same.</p><p class="sm">4 bytes per page needs 2 offset bits, because 2² = 4. A 4 KB page needs 12.</p></div></div>`,
el=>{const PT=[5,6,1,2],S='abcdefghijklmnop';let a=6;
 const draw=()=>{const p=a>>2,d=a&3,f=PT[p];
  const cell=(n,ch,on,tip,now)=>`<button class="ofc ${on?'on':''}" ${ch?`data-a="${S.indexOf(ch)}"`:''}${tp(tip,now)}><small>${n}</small>${ch||'·'}</button>`;
  $('#ofL',el).innerHTML=[0,1,2,3].map(k=>`<div class="ofg ${k===p?'on':''}"><span${tp('page')}>page ${k}</span>${[0,1,2,3].map(j=>cell(k*4+j,S[k*4+j],k*4+j===a,'logical',`Here: ${S[k*4+j]} is in page ${k}, offset ${j}.`)).join('')}</div>`).join('');
  $('#ofT',el).innerHTML=PT.map((fr,k)=>`<div class="ofg ${k===p?'on':''}"><span${tp('pnum')}>page ${k}</span><span${tp('fnum')}>→ frame ${fr}</span></div>`).join('');
  $('#ofR',el).innerHTML=[0,1,2,3,4,5,6,7].map(k=>{const pg=PT.indexOf(k);return`<div class="ofg ${k===f?'on':''}"><span${tp('frame')}>frame ${k}</span>${[0,1,2,3].map(j=>cell(k*4+j,pg<0?'':S[pg*4+j],k===f&&j===d,'physical',`Here: real address ${k*4+j} (frame ${k}, offset ${j}).`)).join('')}</div>`}).join('');
  $('#ofX',el).innerHTML=`<p class="big">You asked for “${S[a]}”, logical address ${a}.</p><div class="bits"><div class="p" style="flex:2"${tp('pnum')}>p = ${p}<small>${p.toString(2).padStart(2,'0')}</small></div><div class="d" style="flex:2"${tp('offset')}>d = ${d}<small>${d.toString(2).padStart(2,'0')}</small></div></div><p>Page table: page ${p} is in frame ${f}. Replace p with f, keep d:</p><div class="bits"><div class="f" style="flex:3"${tp('fnum')}>f = ${f}<small>${f.toString(2).padStart(3,'0')}</small></div><div class="d" style="flex:2"${tp('offset')}>d = ${d}<small>${d.toString(2).padStart(2,'0')}</small></div></div><p class="big">Physical address = ${f} × 4 + ${d} = ${f*4+d}</p>`;
  $$('[data-a]',el).forEach(b=>b.onclick=()=>{a=+b.dataset.a;draw()})};draw()});
