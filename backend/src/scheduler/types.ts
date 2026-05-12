import type { SimProcess } from "@nexusos/shared";

export interface Scheduler {
  readonly name: string;
  select(readyQueue: SimProcess[], running: SimProcess | null): SimProcess | null;
  reset(): void;
}
