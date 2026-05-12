import type { SimProcess } from "@nexusos/shared";
import type { Scheduler } from "./types";

export class FcfsScheduler implements Scheduler {
  readonly name = "FCFS";

  select(readyQueue: SimProcess[], running: SimProcess | null): SimProcess | null {
    if (running) {
      return running;
    }

    return readyQueue[0] ?? null;
  }

  reset(): void {
    return;
  }
}
