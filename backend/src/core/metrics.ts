import type { SimulationEvent, SimulationMetrics } from "@nexusos/shared";

const defaultMetrics: SimulationMetrics = {
  cpuUtilization: 0,
  throughput: 0,
  averageWaitingTime: 0,
  averageTurnaroundTime: 0,
  contextSwitches: 0,
  pageFaults: 0
};

export class MetricsCollector {
  private metrics: SimulationMetrics = { ...defaultMetrics };
  private runningTicks = 0;
  private totalTicks = 0;

  handleEvent(event: SimulationEvent): void {
    switch (event.type) {
      case "CPU_TICK": {
        const payload = event.payload as { running: boolean };
        this.totalTicks += 1;
        if (payload.running) {
          this.runningTicks += 1;
        }
        break;
      }
      case "SCHEDULER_DECISION": {
        const payload = event.payload as { switched: boolean };
        if (payload.switched) {
          this.metrics.contextSwitches += 1;
        }
        break;
      }
      case "PAGE_FAULT": {
        this.metrics.pageFaults += 1;
        break;
      }
      default:
        break;
    }

    if (this.totalTicks > 0) {
      this.metrics.cpuUtilization = Number(
        ((this.runningTicks / this.totalTicks) * 100).toFixed(2)
      );
    }
  }

  snapshot(): SimulationMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = { ...defaultMetrics };
    this.runningTicks = 0;
    this.totalTicks = 0;
  }
}
