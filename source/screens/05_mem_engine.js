/* Memory models. No page code here, so they can be tested alone with the examples from the slides. */

/* Variable partitions (Lecture 9, pages 24 to 26). mem: [{s:start,z:size,p:name or null}] sorted by start.
   fit: 'first' | 'best' | 'worst'. Returns {mem, at, why} or {mem, at:-1, why} when no hole is big enough. */
function allocate(mem,name,size,fit){const holes=mem.map((b,i)=>({...b,i})).filter(b=>!b.p&&b.z>=size);
  if(!holes.length){const free=mem.filter(b=>!b.p).reduce((s,b)=>s+b.z,0);return{mem,at:-1,why:free>=size?`No single hole is big enough, but ${free} KB are free in total. This is external fragmentation.`:`Only ${free} KB are free. Not enough memory.`}}
  const h=fit==='first'?holes[0]:fit==='best'?holes.reduce((m,b)=>b.z<m.z?b:m):holes.reduce((m,b)=>b.z>m.z?b:m);
  const out=mem.slice();out.splice(h.i,1,{s:h.s,z:size,p:name},...(h.z>size?[{s:h.s+size,z:h.z-size,p:null}]:[]));
  const why={first:`First fit takes the first hole that is big enough (at ${h.s} KB, size ${h.z} KB).`,best:`Best fit takes the smallest hole that is big enough (${h.z} KB). The hole left is ${h.z-size} KB.`,worst:`Worst fit takes the largest hole (${h.z} KB). The hole left is ${h.z-size} KB.`}[fit];
  return{mem:out,at:h.s,why}}
function freeBlock(mem,name){const out=mem.map(b=>b.p===name?{...b,p:null}:{...b}),m=[];for(const b of out){const l=m[m.length-1];if(l&&!l.p&&!b.p)l.z+=b.z;else m.push(b)}return m}
function compact(mem){const used=mem.filter(b=>b.p),m=[];let s=mem[0].s;for(const b of used){m.push({...b,s});s+=b.z}const end=mem[mem.length-1].s+mem[mem.length-1].z;if(end>s)m.push({s,z:end-s,p:null});return m}

/* Paging translation (Lecture 10, pages 5 to 8). table: list of frame numbers (null = invalid). */
function translate(addr,pageSize,table){const p=Math.floor(addr/pageSize),d=addr%pageSize;
  if(p>=table.length)return{p,d,err:'The page number is bigger than the page table: trap (addressing error).'};
  const f=table[p];if(f===null||f===undefined)return{p,d,err:'The valid bit of this page is i (invalid): trap to the OS.'};
  return{p,d,f,base:f*pageSize,phys:f*pageSize+d}}
const log2=n=>Math.round(Math.log2(n));

/* Page-table levels (Lecture 11, pages 5 and 9): address bits, page size, size of one page-table entry. */
function levels(bits,pageSize,pte){const off=log2(pageSize),pn=bits-off,inner=log2(pageSize/pte),n=Math.ceil(pn/inner),parts=[];
  let left=pn;for(let i=0;i<n;i++){const b=Math.min(inner,left);parts.unshift(b);left-=b}
  return{off,pn,inner,n,parts}}   // parts: from the outermost table to the inner table

/* Page replacement (Lecture 12, pages 13 to 21). alg: FIFO | OPT | LRU. Returns one row per reference. */
function replace(ref,frames,alg){const F=[],rows=[];let faults=0;const loaded=[],last={};
  ref.forEach((pg,t)=>{let hit=F.includes(pg),victim=null,why='';
    if(hit)why=`Page ${pg} is already in a frame: a hit.`;
    else{faults++;
      if(F.length<frames){F.push(pg);why=`Page fault. A free frame is left, so page ${pg} goes there.`}
      else{let k;
        if(alg==='FIFO'){const v=loaded.find(x=>F.includes(x));k=F.indexOf(v);why=`Page fault. FIFO removes page ${v}: it came in first.`}
        else if(alg==='LRU'){const v=F.reduce((m,x)=>last[x]<last[m]?x:m);k=F.indexOf(v);why=`Page fault. LRU removes page ${v}: it was used longest ago (at step ${last[v]+1}).`}
        else{const nx=x=>{const i=ref.indexOf(x,t+1);return i<0?Infinity:i};const v=F.reduce((m,x)=>nx(x)>nx(m)?x:m);k=F.indexOf(v);why=`Page fault. OPT removes page ${v}: ${nx(v)===Infinity?'it is never used again':`it is needed last (at step ${nx(v)+1})`}.`}
        victim=F[k];F[k]=pg;loaded.splice(loaded.indexOf(victim),1)}
      loaded.push(pg)}
    last[pg]=t;rows.push({t,pg,hit,victim,why,frames:F.slice()})});
  return{rows,faults,hits:ref.length-faults}}
const EX12_1=[7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1],EX12_2=[1,2,3,4,1,2,5,1,2,3,4,5];

/* Effective access time */
const eatTLB=(hit,mem)=>hit*mem+(1-hit)*2*mem;                 // Lecture 10, page 14
const eatPF=(p,mem,fault)=>(1-p)*mem+p*fault;                    // Lecture 12, page 8
