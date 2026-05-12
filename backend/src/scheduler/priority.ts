import type { SimProcess } from "@nexusos/shared";
import type { Scheduler } from "./types";

export class PriorityScheduler implements Scheduler {
  readonly name = "Priority";

  select(readyQueue: SimProcess[], running: SimProcess | null): SimProcess | null {
    const candidates = running ? [running, ...readyQueue] : [...readyQueue];
    if (candidates.length === 0) {
      return null;
    }

    let selected: SimProcess = candidates[0]!;

    for (const candidate of candidates) {
      if (candidate.priority < selected.priority) {
        selected = candidate;
        continue;
      }

      if (candidate.priority === selected.priority) {
        if (running && candidate.pid === running.pid) {
          selected = candidate;
          continue;
        }

        if (candidate.remainingTime < selected.remainingTime) {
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
