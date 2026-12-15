/* fork() model. No page code here, so it can be tested alone.
   A program is a list of instructions. Each process has its own copy of the variables (fork copies them).
   ['print',text]  ['printv',text,var]  ['set',var,value]  ['inc',var]  ['fork',var]  ['jz',var,label] jump if var==0
   ['jnz',var,label]  ['jmp',label]  ['label',name]  ['wait']  ['sleep',seconds]  ['exit']  ['exec',programName]
   Order: the process that runs keeps the CPU until it waits, sleeps or ends. Then the next ready one (oldest first).
   The real order can change from run to run. The number of processes and of printed lines does not. */
function forkRun(progs,main,o={}){
  const P=[],out=[],log=[];let next=o.firstPid||1001,clock=0;
  const code=n=>{const c=progs[n],L={};c.forEach((x,i)=>{if(x[0]==='label')L[x[1]]=i});return{c,L,n}};
  const mk=(ppid,img,vars,pc)=>{const p={pid:next++,ppid,ppid0:ppid,img,vars:{...vars},pc,st:'ready',kids:[],wake:0,born:clock,code:img.n};P.push(p);return p};
  const shell={pid:o.shellPid||500};
  let tick=0;const rd=p=>{p.st='ready';p.ready=++tick};
  const first=mk(shell.pid,code(main),{},0);first.ready=0;
  const find=pid=>P.find(p=>p.pid===pid);
  const ev=(p,t,k,hw,os)=>log.push({t:clock,pid:p.pid,txt:t,k,hw,os,snap:P.map(q=>({pid:q.pid,ppid:q.ppid,ppid0:q.ppid0,st:q.st,vars:{...q.vars},code:q.code})),out:[...out]});
  const reap=(par)=>{const z=P.find(q=>q.ppid===par.pid&&q.st==='zombie');if(z){z.st='gone';return z}return null};
  const finish=p=>{p.st='zombie';
    for(const c of P)if(c.ppid===p.pid&&c.st!=='gone'){if(c.st==='zombie'){c.st='gone'}else{c.ppid=1;c.orphan=true}}
    const par=find(p.ppid);
    if(!par){p.st='gone';return 'Its parent is the shell, which collects it at once.'}
    if(p.ppid===1){p.st='gone';return 'Its parent is init (PID 1), which calls wait() and removes it at once.'}
    if(par.st==='waiting'){p.st='gone';rd(par);par.pc++;return `Its parent ${par.pid} was waiting in wait(), so the parent collects the exit status at once and wakes up.`}
    return `Its parent ${par.pid} has not called wait() yet. It stays in the process table as a zombie.`};
  let guard=0;
  while(guard++<4000){
    let p=P.filter(q=>q.st==='ready').sort((a,b)=>a.ready-b.ready||a.pid-b.pid)[0];
    if(!p){const s=P.filter(q=>q.st==='sleeping');if(!s.length)break;const w=Math.min(...s.map(q=>q.wake));clock=w;for(const q of s)if(q.wake<=w)rd(q);continue}
    p.st='running';
    while(p.st==='running'&&guard++<4000){
      const x=p.img.c[p.pc];if(!x){const why=finish(p);ev(p,`${p.pid} reaches the end of main and ends.`,'exit','The CPU stops running this process.',`The OS frees its memory and files. ${why}`);break}
      p.pc++;const op=x[0];
      if(op==='label')continue;
      if(op==='print'||op==='printv'){const s=op==='print'?x[1]:x[1].replace('%d',x[2]==='getpid'?p.pid:x[2]==='getppid'?p.ppid:p.vars[x[2]]);out.push({pid:p.pid,s});ev(p,`${p.pid} prints "${s.trim()}"`,'print','',`printf asks the OS to write to the screen (a write system call).`)}
      else if(op==='set'){p.vars[x[1]]=x[2]}
      else if(op==='inc'){p.vars[x[1]]++;ev(p,`${p.pid}: ${x[1]}++ makes its own ${x[1]} = ${p.vars[x[1]]}`,'inc','The CPU changes a value in this process’s own memory.','Nothing. Each process has its own copy, so the other process does not see this change.')}
      else if(op==='fork'){const c=mk(p.pid,p.img,p.vars,p.pc);c.vars[x[1]]=0;p.vars[x[1]]=c.pid;rd(c);p.kids.push(c.pid);
        ev(p,`${p.pid} calls fork(). A new child ${c.pid} is born. In the parent ${x[1]} = ${c.pid}, in the child ${x[1]} = 0.`,'fork','A trap: the CPU switches to kernel mode for the system call.',`The OS makes a new PCB (PID ${c.pid}) and copies the parent’s memory. Both continue after fork().`)}
      else if(op==='jz'||op==='jnz'){const z=p.vars[x[1]]===0;if(op==='jz'?z:!z)p.pc=p.img.L[x[2]]}
      else if(op==='jmp'){p.pc=p.img.L[x[1]]}
      else if(op==='wait'){const z=reap(p);
        if(z){ev(p,`${p.pid} calls wait(). Child ${z.pid} is already a zombie, so wait() collects it at once.`,'wait','',`The OS gives the exit status to the parent and removes the zombie ${z.pid} from the process table.`)}
        else if(P.some(q=>q.ppid===p.pid&&!['zombie','gone'].includes(q.st))){p.st='waiting';p.pc--;ev(p,`${p.pid} calls wait(). A child is still running, so the parent sleeps.`,'wait','',`The OS moves the parent to the waiting state until a child ends.`);break}
        else ev(p,`${p.pid} calls wait(), but it has no children left. wait() returns at once.`,'wait','','wait() returns -1: nothing to wait for.')}
      else if(op==='sleep'){p.st='sleeping';p.wake=clock+x[1];ev(p,`${p.pid} calls sleep(${x[1]}).`,'sleep','A timer will interrupt later.',`The OS moves ${p.pid} to the waiting state and runs another process.`);break}
      else if(op==='exec'){p.img=code(x[1]);p.code=x[1];p.pc=0;p.vars={};ev(p,`${p.pid} calls exec("${x[1]}"). Its whole program is replaced. Same PID.`,'exec','',`The OS loads the new program into the process’s memory: new text, data, heap and stack. exec() does not come back.`)}
      else if(op==='exit'){const why=finish(p);ev(p,`${p.pid} calls exit().`,'exit','The CPU stops running this process.',`The OS frees its memory and files. ${why}`);break}
    }
    if(p.st==='running')rd(p);
  }
  return{P,out,log,shell}}

/* The programs used on the page. Each has C code to show and the instructions above. */
const loopFork=n=>{const c=[];for(let i=0;i<n;i++)c.push(['fork','x']);c.push(['printv','I am %d\n','getpid']);return c};
const FORKP={
 htu:{t:'HTU / OS (your notebook)',src:'Your notebook, Oct 18',c:`int main() {
  printf("HTU\\n");
  int x = fork();
  printf("OS\\n");
  return 0;
}`,p:{main:[['print','HTU\n'],['fork','x'],['print','OS\n']]},main:'main'},
 y:{t:'y = 7, y++ (your notebook)',src:'Your notebook',c:`int main() {
  int y = 7;
  int x = fork();
  y++;
  printf("y= %d\\n", y);
  return 0;
}`,p:{main:[['set','y',7],['fork','x'],['inc','y'],['printv','y= %d\n','y']]},main:'main'},
 ifelse:{t:'Parent and child do different work (slide)',src:'Lecture 4, page 9',c:`pid = fork();
if (pid == 0) {          // child
  printf("Child Process: PID = %d\\n", getpid());
} else {                 // parent
  printf("Parent Process: PID = %d\\n", getpid());
  wait(NULL);
}`,p:{main:[['fork','pid'],['jnz','pid','par'],['printv','Child Process: PID = %d\n','getpid'],['exit'],['label','par'],['printv','Parent Process: PID = %d\n','getpid'],['wait']]},main:'main'},
 chain:{t:'The child forks again (your notebook)',src:'Your notebook',c:`int main() {
  int x = fork();          // P1 makes P2
  if (x > 0) {
    // P1 only
  } else {
    int y = fork();        // P2 makes P3
  }
  return 0;
}`,p:{main:[['fork','x'],['jnz','x','end'],['fork','y'],['label','end'],['printv','I am %d\n','getpid']]},main:'main'},
 two:{t:'fork(); fork();',src:'Common exam question',c:`int main() {
  fork();
  fork();
  printf("I am %d\\n", getpid());
}`,p:{main:loopFork(2)},main:'main'},
 three:{t:'fork(); fork(); fork();',src:'Common exam question',c:`int main() {
  fork();
  fork();
  fork();
  printf("I am %d\\n", getpid());
}`,p:{main:loopFork(3)},main:'main'},
 lab1:{t:'Lab 1, task 1: P1 and four children (q1.c)',src:'Lab 1, task 1; your q1.c',c:`printf("P1 (parent): pid = %d\\n", getpid());
for (int i = 2; i <= 5; i++) {
  pid_t pid = fork();
  if (pid == 0) {
    printf("P%d (child): pid = %d\\n", i, getpid());
    exit(0);
  }
}
for (int i = 0; i < 4; i++) wait(NULL);
printf("All children finished.\\n");`,p:{main:[['printv','P1 (parent): pid = %d\n','getpid'],
  ...[2,3,4,5].flatMap(i=>[['fork','pid'],['jnz','pid','n'+i],['printv',`P${i} (child): pid = %d\n`,'getpid'],['exit'],['label','n'+i]]),
  ['wait'],['wait'],['wait'],['wait'],['print','All children finished.\n']]},main:'main'},
 orphan:{t:'Lab 1, task 2: an orphan (q2.c)',src:'Lab 1, task 2; your q2.c',c:`pid_t pid = fork();
if (pid == 0) {
  printf("Child: pid = %d, parent = %d\\n", getpid(), getppid());
  sleep(5);
  printf("Child: pid = %d, new parent = %d\\n", getpid(), getppid());
} else {
  printf("Parent: pid = %d\\n", getpid());
  sleep(1);
  exit(0);
}`,p:{main:[['fork','pid'],['jnz','pid','par'],['printv','Child: parent = %d\n','getppid'],['sleep',5],['printv','Child: new parent = %d\n','getppid'],['exit'],['label','par'],['printv','Parent: pid = %d\n','getpid'],['sleep',1],['exit']]},main:'main'},
 zombie:{t:'Lab 1, task 3: a zombie (q3.c)',src:'Lab 1, task 3; your q3.c',c:`pid_t pid = fork();
if (pid == 0) {
  printf("Child exiting\\n");
  exit(0);
} else {
  printf("Parent sleeping\\n");
  sleep(30);
}`,p:{main:[['fork','pid'],['jnz','pid','par'],['print','Child exiting\n'],['exit'],['label','par'],['print','Parent sleeping\n'],['sleep',30]]},main:'main'},
 exec:{t:'Lab 1, task 4: fork, then exec (q4parent.c)',src:'Lab 1, task 4; your q4.c and q4parent.c',c:`pid_t pid = fork();
if (pid == 0) {
  execl("./q4_child", "q4_child", NULL);
} else {
  printf("Parent waiting\\n");
  wait(NULL);
  printf("Parent done\\n");
}
/* q4_child: prints, sleep(10), prints */`,p:{main:[['fork','pid'],['jnz','pid','par'],['exec','q4_child'],['label','par'],['print','Parent waiting\n'],['wait'],['print','Parent done\n']],
  q4_child:[['print','This is a chiled Process\n'],['sleep',10],['print','Chiled finished\n']]},main:'main'},
};
