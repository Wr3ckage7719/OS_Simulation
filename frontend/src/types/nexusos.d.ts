import type {
  SchedulerType,
  SimulationConfig,
  SimulationEvent,
  SimulationMetrics,
  WorkloadDefinition
} from "@nexusos/shared";

export {};

declare global {
  interface Window {
    nexusos?: {
      start: () => void | Promise<void>;
      stop: () => void | Promise<void>;
      step: () => void | Promise<void>;
      reset: () => void | Promise<void>;
      getConfig: () => Promise<SimulationConfig>;
      setConfig: (config: Partial<SimulationConfig>) => Promise<SimulationConfig>;
      getScheduler: () => Promise<SchedulerType>;
      setScheduler: (type: SchedulerType) => Promise<SchedulerType>;
      getMetrics: () => Promise<SimulationMetrics>;
      loadWorkload: (processes: WorkloadDefinition[]) => void | Promise<void>;
      onEvent: (handler: (event: SimulationEvent) => void) => () => void;
    };
  }
}
