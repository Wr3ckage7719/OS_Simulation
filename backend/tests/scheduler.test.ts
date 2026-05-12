import { describe, expect, it } from "vitest";
import { RoundRobinScheduler } from "../src/scheduler/round-robin";
import { SjfScheduler } from "../src/scheduler/sjf";
import { PriorityScheduler } from "../src/scheduler/priority";
import type { SimProcess } from "@nexusos/shared";

const makeProcess = (pid: number): SimProcess => ({
  pid,
  name: `P${pid}`,
  burstTime: 3,
  remainingTime: 3,
  priority: 1,
  state: "ready"
});

describe("RoundRobinScheduler", () => {
  it("rotates after quantum expires", () => {
    const scheduler = new RoundRobinScheduler(2);
    const readyQueue: SimProcess[] = [makeProcess(1), makeProcess(2)];

    let running: SimProcess | null = null;

    let selected = scheduler.select(readyQueue, running);
    expect(selected?.pid).toBe(1);
    running = selected;
    readyQueue.shift();

    selected = scheduler.select(readyQueue, running);
    expect(selected?.pid).toBe(1);

    selected = scheduler.select(readyQueue, running);
    expect(selected?.pid).toBe(2);
  });
});

describe("SjfScheduler", () => {
  it("selects the shortest remaining job", () => {
    const scheduler = new SjfScheduler();
    const readyQueue: SimProcess[] = [
      { ...makeProcess(1), remainingTime: 5 },
      { ...makeProcess(2), remainingTime: 2 }
    ];
    const running: SimProcess = { ...makeProcess(3), remainingTime: 4 };

    const selected = scheduler.select(readyQueue, running);
    expect(selected?.pid).toBe(2);
  });
});

describe("PriorityScheduler", () => {
  it("selects the highest priority process", () => {
    const scheduler = new PriorityScheduler();
    const readyQueue: SimProcess[] = [
      { ...makeProcess(1), priority: 3 },
      { ...makeProcess(2), priority: 1 }
    ];
    const running: SimProcess = { ...makeProcess(3), priority: 2 };

    const selected = scheduler.select(readyQueue, running);
    expect(selected?.pid).toBe(2);
  });
});
