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
  private createdAt = new Map<number, number>();
  private readySince = new Map<number, number>();
  private waitingByPid = new Map<number, number>();
  private terminatedCount = 0;
  private waitingSum = 0;
  private turnaroundSum = 0;
  private lastTime = 0;

  handleEvent(event: SimulationEvent): void {
    this.lastTime = event.time;

    switch (event.type) {
      case "CPU_TICK": {
        const payload = event.payload as { running: boolean };
        this.totalTicks += 1;
        if (payload.running) {
          this.runningTicks += 1;
        }
        break;
      }
      case "PROCESS_CREATED": {
        const payload = event.payload as { pid?: number };
        if (typeof payload.pid === "number") {
          this.createdAt.set(payload.pid, event.time);
          this.waitingByPid.set(payload.pid, 0);
        }
        break;
      }
      case "PROCESS_STATE_CHANGED": {
        const payload = event.payload as { pid?: number; state?: string };
        if (typeof payload.pid !== "number" || typeof payload.state !== "string") {
          break;
        }

        if (payload.state === "ready") {
          this.readySince.set(payload.pid, event.time);
          break;
        }

        if (payload.state === "running") {
          const readyAt = this.readySince.get(payload.pid);
          if (readyAt !== undefined) {
            const currentWait = this.waitingByPid.get(payload.pid) ?? 0;
            this.waitingByPid.set(payload.pid, currentWait + (event.time - readyAt));
            this.readySince.delete(payload.pid);
          }
          break;
        }

        if (payload.state === "terminated") {
          const createdAt = this.createdAt.get(payload.pid);
          if (createdAt !== undefined) {
            this.turnaroundSum += event.time - createdAt;
          }

          const waited = this.waitingByPid.get(payload.pid) ?? 0;
          this.waitingSum += waited;
          this.terminatedCount += 1;

          this.createdAt.delete(payload.pid);
          this.readySince.delete(payload.pid);
          this.waitingByPid.delete(payload.pid);

          this.updateAverages();
          this.updateThroughput();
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

    this.updateThroughput();
  }

  snapshot(): SimulationMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = { ...defaultMetrics };
    this.runningTicks = 0;
    this.totalTicks = 0;
    this.createdAt.clear();
    this.readySince.clear();
    this.waitingByPid.clear();
    this.terminatedCount = 0;
    this.waitingSum = 0;
    this.turnaroundSum = 0;
    this.lastTime = 0;
  }

  private updateAverages(): void {
    if (this.terminatedCount === 0) {
      this.metrics.averageWaitingTime = 0;
      this.metrics.averageTurnaroundTime = 0;
      return;
    }

    this.metrics.averageWaitingTime = Number(
      (this.waitingSum / this.terminatedCount).toFixed(2)
    );
    this.metrics.averageTurnaroundTime = Number(
      (this.turnaroundSum / this.terminatedCount).toFixed(2)
    );
  }

  private updateThroughput(): void {
    if (this.lastTime <= 0 || this.terminatedCount === 0) {
      this.metrics.throughput = 0;
      return;
    }

    const seconds = this.lastTime / 1000;
    this.metrics.throughput = Number((this.terminatedCount / seconds).toFixed(2));
  }
}
