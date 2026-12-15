# Operating Systems, explained (an interactive study page)

I'm a third-year CS student at HTU (Amman). When I started studying Operating Systems I realised I could not learn it by only reading slides, so I built the study page I wished I had.

### [⬇ Download it (ZIP)](https://github.com/userLeen00/os-interactive-study/archive/refs/heads/main.zip)

You are welcome to download it and study with it.

**It is one HTML file. Double-click `os-explorer.html`. No install, no internet, works in light and dark mode and on a phone.**

## Screenshots

![The scheduling simulator](docs/screenshots/os-1.jpg)

*The scheduling simulator*

![FIFO, OPT and LRU](docs/screenshots/os-2.jpg)

*FIFO, OPT and LRU*

![The life of a process](docs/screenshots/os-3.jpg)

*The life of a process*

![The paging translator](docs/screenshots/os-4.jpg)

*The paging translator*

## What is in it

40 screens, in the order the course teaches:

| Part | What you can do |
|---|---|
| **Start from zero** | 9 tiny ideas (CPU, RAM, process, address, page, page fault...), one at a time, each with a drawing and a one-tap question |
| **Exam roadmap** | A step-by-step plan for the memory and virtual memory exam, with a tick box for each step |
| **1. Introduction to OS** | Layers, storage pyramid, user mode vs kernel mode, system calls |
| **2. I/O management** | Boot, drivers, polling vs interrupts vs DMA |
| **3. Processes** | PCB, states, context switch, `fork()` step by step, zombies and orphans |
| **4. IPC** | Pipes, shared memory, messages |
| **5. CPU scheduling** | A scheduler simulator (FCFS, SJF, Priority, Round-Robin, MLFQ) where you change the numbers and watch the Gantt chart |
| **6. Memory management** | *Why do we need it?*, binding and the MMU, first/best/worst fit, a paging translator, TLB and effective access time, multilevel page tables, swapping |
| **7. Virtual memory** | Demand paging, a page fault in 8 steps, a FIFO / LRU / OPT simulator (try Belady's anomaly), and why one page fault in 1000 accesses makes memory 11 times slower |
| **Check yourself** | A glossary of every word, a quiz, and a list of things to ask the doctor |

## What makes it different from notes

- **Everything runs.** Type a logical address and watch it split into page number and offset, go through the page table, and come out as a physical address. Change the page size, the hit ratio or the quantum and the answers change.
- **Hardware vs OS, at every step.** Every screen says what the hardware does and what the OS does. This is the part students mix up most.
- **Hover (or tap) any box** to see what it is and *why we need it*.
- **One real model, many screens.** The scheduler, the fork tree and the memory are small programs that give real answers. The screens are drawn from them, so no number on the page is typed by hand.
- **Tested against the course.** The models are checked against every solved example from the slides and against random cases (for scheduling: 18 slide examples plus 2,800 random ones). A mismatch is either a bug or a mistake on the slide, and I found some of both.
- **Colour families.** Words are grouped by one question ("can you touch it?", "is it hardware or software?"), and keep their colour everywhere.

## How it is organised

```
os-explorer.html     the finished page (everything inside one file)
source/
  screens/           one file per topic; the models are the *_engine.js files
  tests/             checks that run the models against the slide examples
  main.js core.js    the small engine: menu, player, diagrams, quiz, tooltips
  style.css
```

To run the model tests (macOS):

```bash
cd source
cat screens/05_sched_engine.js tests/sched_test.js > /tmp/t.js && osascript -l JavaScript /tmp/t.js
```

(use `05_proc_engine.js` + `proc_test.js`, or `05_mem_engine.js` + `mem_test.js`, for the others)

## Honest notes

- This is a study aid, not an official source. It can contain mistakes. Always check the slides and the doctor.
- Anything that is not in the lecture slides is marked "Extra". Places where my notes and the slides disagree are marked "check with the doctor".
- I built it with Claude as a coding partner; the course, the questions, the structure and what I wanted to understand are mine.

Made by Leen Shannak.
