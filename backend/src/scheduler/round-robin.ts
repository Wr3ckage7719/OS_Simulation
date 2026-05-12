import type { SimProcess } from "@nexusos/shared";
import type { Scheduler } from "./types";

export class RoundRobinScheduler implements Scheduler {
  readonly name = "Round Robin";
  private sliceRemaining = 0;
  private readonly quantum: number;

  constructor(quantum: number) {
    this.quantum = Math.max(1, quantum);
  }

  select(readyQueue: SimProcess[], running: SimProcess | null): SimProcess | null {
    if (running && this.sliceRemaining > 0) {
      this.sliceRemaining -= 1;
      return running;
    }

    if (readyQueue.length === 0) {
      if (running) {
        this.sliceRemaining = this.quantum - 1;
      }
      return running;
    }

    this.sliceRemaining = this.quantum - 1;
    return readyQueue[0] ?? null;
  }

  reset(): void {
    this.sliceRemaining = 0;
  }
}
