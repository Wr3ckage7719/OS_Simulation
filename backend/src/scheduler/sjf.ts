import type { SimProcess } from "@nexusos/shared";
import type { Scheduler } from "./types";

export class SjfScheduler implements Scheduler {
  readonly name = "SJF";

  select(readyQueue: SimProcess[], running: SimProcess | null): SimProcess | null {
    const candidates = running ? [running, ...readyQueue] : [...readyQueue];
    if (candidates.length === 0) {
      return null;
    }

    let selected: SimProcess = candidates[0]!;

    for (const candidate of candidates) {
      if (candidate.remainingTime < selected.remainingTime) {
        selected = candidate;
        continue;
      }

      if (candidate.remainingTime === selected.remainingTime && running) {
        if (candidate.pid === running.pid) {
          selected = candidate;
        }
      }
    }

    return selected;
  }

  reset(): void {
    return;
  }
}
