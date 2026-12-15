/* Run: cat screens/05_mem_engine.js tests/mem_test.js > t.js && osascript -l JavaScript t.js */
(()=>{const bad=[],eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))bad.push(`${n}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`)},near=(n,a,b)=>{if(Math.abs(a-b)>1e-9)bad.push(`${n}: ${a} not ${b}`)};
// Lecture 12 examples
eq('FIFO ex1',replace(EX12_1,3,'FIFO').faults,15);eq('OPT ex1',replace(EX12_1,3,'OPT').faults,9);eq('LRU ex1',replace(EX12_1,3,'LRU').faults,12);
eq('FIFO ex2 3',replace(EX12_2,3,'FIFO').faults,9);eq('FIFO ex2 4',replace(EX12_2,4,'FIFO').faults,10);eq('OPT ex2 4',replace(EX12_2,4,'OPT').faults,6);
// FIFO ex1: first replacement removes 7, the reference to 3 removes 0
const f=replace(EX12_1,3,'FIFO').rows;eq('FIFO victim at 2',f[3].victim,7);eq('FIFO victim at 3',f[5].victim,0);eq('FIFO victim next 0',f[6].victim,1);
const o=replace(EX12_1,3,'OPT').rows;eq('OPT 2 replaces 7',o[3].victim,7);eq('OPT 3 replaces 1',o[5].victim,1);
const l=replace(EX12_1,3,'LRU').rows;eq('LRU 4 replaces 2',l[7].victim,2);eq('LRU then 2 replaces 3',l[8].victim,3);
// random: OPT never worse, LRU and OPT never get worse with more frames
for(let i=0;i<300;i++){const r=[...Array(5+Math.random()*20|0)].map(()=>Math.random()*6|0),fr=1+Math.random()*5|0;const a=replace(r,fr,'OPT').faults;
  for(const al of['FIFO','LRU'])if(replace(r,fr,al).faults<a)bad.push('OPT not best '+r);for(const al of['OPT','LRU'])if(replace(r,fr+1,al).faults>replace(r,fr,al).faults)bad.push('Belady in '+al)}
// Lecture 10
eq('paging 0x7',translate(7,4,[5,6,1,2]).phys,27);
const T=[4,6,8,9,12,1];eq('ex2 142A',translate(0x142A,1024,T).phys,0x042A);eq('ex2 0AF1',translate(0x0AF1,1024,T).phys,0x22F1);
eq('ex2 parts',[translate(0x142A,1024,T).p,translate(0x142A,1024,T).d],[5,0x2A]);
near('EAT 80',eatTLB(.8,10),12);near('EAT 99',eatTLB(.99,10),10.1);
// Lecture 11
eq('32-bit',levels(32,4096,4),{off:12,pn:20,inner:10,n:2,parts:[10,10]});eq('64-bit',levels(64,4096,4).parts,[2,10,10,10,10,10]);eq('64-bit n',levels(64,4096,4).n,6);
// Lecture 12
near('EAT pf',eatPF(.001,1,10000),10.999);
// Lecture 9: first, best, worst
const M=[{s:0,z:100,p:null},{s:100,z:50,p:'A'},{s:150,z:300,p:null},{s:450,z:50,p:'B'},{s:500,z:120,p:null}];
eq('first',allocate(M,'C',110,'first').at,150);eq('best',allocate(M,'C',110,'best').at,500);eq('worst',allocate(M,'C',110,'worst').at,150);eq('none',allocate(M,'C',400,'first').at,-1);
const fr=freeBlock(M,'A');eq('merge',fr[0],{s:0,z:450,p:null});const c=compact(M);eq('compact',c.map(b=>[b.s,b.z,b.p]),[[0,50,'A'],[50,50,'B'],[100,520,null]]);
return bad.join('\n')||'OK: all memory tests pass'})()
