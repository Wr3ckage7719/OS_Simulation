import { describe, expect, it } from "vitest";
import { RoundRobinScheduler } from "../src/scheduler/round-robin";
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
