import type { SimulationEvent, WorkloadDefinition } from "@nexusos/shared";

export {};

declare global {
  interface Window {
    nexusos?: {
      start: () => void | Promise<void>;
      stop: () => void | Promise<void>;
      step: () => void | Promise<void>;
      loadWorkload: (processes: WorkloadDefinition[]) => void | Promise<void>;
      onEvent: (handler: (event: SimulationEvent) => void) => () => void;
    };
  }
}
