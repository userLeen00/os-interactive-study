/* run: cat screens/05_io_engine.js tests/io_test.js > /tmp/t.js && osascript -l JavaScript /tmp/t.js */
const bad=[];const eq=(a,b,m)=>{if(Math.abs(a-b)>1e-6)bad.push(m+': got '+a+', expected '+b)};
let r=ioModel({n:4,dev:10,irq:2,setup:5});
eq(r.all[0].T,40,'poll T');eq(r.all[0].cpu,40,'poll cpu');eq(r.all[0].free,0,'poll free');eq(r.all[0].ints,0,'poll ints');
eq(r.all[1].T,48,'intr T');eq(r.all[1].cpu,8,'intr cpu');eq(r.all[1].ints,4,'intr ints');
eq(r.all[2].T,47,'dma T');eq(r.all[2].cpu,7,'dma cpu');eq(r.all[2].ints,1,'dma ints');
if(r.least.name!=='DMA')bad.push('least should be DMA');if(r.fast.name!=='Polling')bad.push('fastest should be Polling');
for(let k=0;k<300;k++){const p={n:1+Math.floor(Math.random()*400),dev:Math.random()*50,irq:Math.random()*20,setup:Math.random()*30};const x=ioModel(p);
 x.all.forEach(m=>{const sum=m.seg.reduce((a,s)=>a+s[1],0);eq(sum,m.T,m.name+' pieces add up');eq(m.cpu+m.free,m.T,m.name+' cpu+free');if(m.free<-1e-9)bad.push(m.name+' negative free')});
 eq(x.all[1].ints,p.n,'one interrupt per byte');eq(x.all[2].ints,1,'dma one interrupt');if(x.pollOk!==(p.dev<p.irq))bad.push('pollOk')}
bad.length?bad.slice(0,10).join('\n'):'OK: all I/O tests pass';
