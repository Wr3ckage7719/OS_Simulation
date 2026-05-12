export type ProcessState =
  | "new"
  | "ready"
  | "running"
  | "waiting"
  | "terminated";

export interface SimProcess {
  pid: number;
  name: string;
  burstTime: number;
  remainingTime: number;
  priority: number;
  state: ProcessState;
}

export type PageReplacement = "fifo" | "lru";

export interface SimulationConfig {
  tickMs: number;
  quantum: number;
  totalMemory: number;
  pageSize: number;
  pageReplacement: PageReplacement;
}

export interface WorkloadDefinition {
  name: string;
  burstTime: number;
  priority: number;
}

export interface Workload {
  processes: WorkloadDefinition[];
}

export type SchedulerType = "fcfs" | "round-robin" | "sjf" | "priority";
