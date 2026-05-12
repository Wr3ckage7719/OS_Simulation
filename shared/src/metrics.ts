export interface SimulationMetrics {
  cpuUtilization: number;
  throughput: number;
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  contextSwitches: number;
  pageFaults: number;
}
