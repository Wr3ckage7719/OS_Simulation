import type { SimProcess, WorkloadDefinition } from "@nexusos/shared";

export class ProcessManager {
  private readyQueue: SimProcess[] = [];
  private waitingQueue: SimProcess[] = [];
  private running: SimProcess | null = null;
  private nextPid = 1;

  createProcess(definition: WorkloadDefinition): SimProcess {
    const process: SimProcess = {
      pid: this.nextPid,
      name: definition.name,
      burstTime: definition.burstTime,
      remainingTime: definition.burstTime,
      priority: definition.priority,
      state: "new"
    };

    this.nextPid += 1;
    return process;
  }

  loadWorkload(definitions: WorkloadDefinition[]): SimProcess[] {
    return definitions.map((definition) => this.createProcess(definition));
  }

  enqueueReady(process: SimProcess): void {
    if (process.state !== "terminated") {
      process.state = "ready";
      this.readyQueue.push(process);
    }
  }

  dequeueReady(): SimProcess | null {
    return this.readyQueue.shift() ?? null;
  }

  getReadyQueue(): SimProcess[] {
    return this.readyQueue;
  }

  getRunning(): SimProcess | null {
    return this.running;
  }

  setRunning(process: SimProcess | null): void {
    this.running = process;
    if (process) {
      process.state = "running";
    }
  }

  reset(): void {
    this.readyQueue = [];
    this.waitingQueue = [];
    this.running = null;
    this.nextPid = 1;
  }
}
