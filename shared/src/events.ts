export type EventType =
  | "SIMULATION_STARTED"
  | "SIMULATION_STOPPED"
  | "SIMULATION_RESET"
  | "CPU_TICK"
  | "PROCESS_CREATED"
  | "PROCESS_STATE_CHANGED"
  | "SCHEDULER_DECISION"
  | "MEMORY_ALLOCATED"
  | "MEMORY_FREED"
  | "PAGE_FAULT"
  | "DEVICE_INTERRUPT"
  | "DEADLOCK_DETECTED"
  | "SECURITY_AUDIT";

export interface SimulationEvent<T = unknown> {
  type: EventType;
  time: number;
  payload: T;
}
