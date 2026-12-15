/* I/O model (Lecture 3, pages 6 to 9). No page code here, so test.js can run it alone.
   Inputs: n bytes, dev = µs the device needs per byte, irq = µs of CPU work for one interrupt,
   setup = µs the driver needs to start a DMA transfer.
   For each method: T = time until all data is in RAM, cpu = CPU time spent on this I/O,
   free = CPU time left for other programs, ints = number of interrupts, seg = timeline pieces [start, length, 'io' or 'free']. */
function ioModel({n,dev,irq,setup}){
  const merge=s=>s.reduce((a,x)=>{const l=a[a.length-1];if(l&&l[2]===x[2]&&Math.abs(l[0]+l[1]-x[0])<1e-9)l[1]+=x[1];else if(x[1]>0)a.push([...x]);return a},[]);
  const out=(name,T,seg,ints)=>{seg=merge(seg);const cpu=seg.filter(s=>s[2]==='io').reduce((a,s)=>a+s[1],0);return{name,T,cpu,free:T-cpu,ints,seg}};
  /* Polling: the CPU loops on the status register for the whole transfer. */
  const poll=out('Polling',n*dev,[[0,n*dev,'io']],0);
  /* Interrupts: the device works on one byte (CPU free), then one interrupt per byte (CPU busy). */
  const s2=[];let t=0;for(let i=0;i<n;i++){s2.push([t,dev,'free']);t+=dev;s2.push([t,irq,'io']);t+=irq}
  const intr=out('Interrupts',t,s2,n);
  /* DMA: the driver starts it, the controller copies the block alone, then one interrupt. */
  const dma=out('DMA',setup+n*dev+irq,[[0,setup,'io'],[setup,n*dev,'free'],[setup+n*dev,irq,'io']],1);
  const all=[poll,intr,dma],least=all.reduce((a,b)=>b.cpu<a.cpu?b:a),fast=all.reduce((a,b)=>b.T<a.T?b:a);
  return{all,least,fast,pollOk:dev<irq};
}
