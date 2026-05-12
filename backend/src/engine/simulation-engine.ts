import type {
  EventType,
  SchedulerType,
  SimProcess,
  SimulationConfig,
  WorkloadDefinition
} from "@nexusos/shared";
import { EventBus } from "../core/event-bus";
import { SimulationClock } from "../core/simulation-clock";
import { MetricsCollector } from "../core/metrics";
import { ProcessManager } from "../process/process-manager";
import { FcfsScheduler } from "../scheduler/fcfs";
import { RoundRobinScheduler } from "../scheduler/round-robin";
import { SjfScheduler } from "../scheduler/sjf";
import { PriorityScheduler } from "../scheduler/priority";
import type { Scheduler } from "../scheduler/types";
import { MemoryManager } from "../memory/memory-manager";
import { DeviceManager } from "../devices/device-manager";
import { FileSystemSimulator } from "../filesystem/filesystem-sim";
import { SecurityManager } from "../security/security-manager";

const DEFAULT_CONFIG: SimulationConfig = {
  tickMs: 250,
  quantum: 2,
  totalMemory: 1024,
  pageSize: 4,
  pageReplacement: "fifo"
};

export const createDefaultConfig = (): SimulationConfig => ({
  ...DEFAULT_CONFIG
});

export class SimulationEngine {
  private readonly eventBus = new EventBus();
  private readonly metrics = new MetricsCollector();
  private readonly processManager = new ProcessManager();
  private memoryManager: MemoryManager;
  private readonly deviceManager = new DeviceManager(this.eventBus);
  private readonly fileSystem = new FileSystemSimulator(this.eventBus);
  private readonly securityManager = new SecurityManager(this.eventBus);

  private config: SimulationConfig;
  private clock: SimulationClock;
  private scheduler: Scheduler;
  private schedulerType: SchedulerType;
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    config: SimulationConfig = createDefaultConfig(),
    schedulerType: SchedulerType = "round-robin"
  ) {
    this.config = config;
    this.clock = new SimulationClock(config.tickMs);
    this.schedulerType = schedulerType;
    this.scheduler = this.createScheduler(schedulerType, config);
    this.memoryManager = new MemoryManager(this.eventBus, config);

    this.eventBus.onAny((event) => this.metrics.handleEvent(event));
  }

  onEvent(handler: (event: { type: EventType; time: number; payload: unknown }) => void): () => void {
    return this.eventBus.onAny(handler);
  }

  getMetrics() {
    return this.metrics.snapshot();
  }

  getConfig(): SimulationConfig {
    return { ...this.config };
  }

  getSchedulerType(): SchedulerType {
    return this.schedulerType;
  }

  setConfig(config: Partial<SimulationConfig>): void {
    this.config = { ...this.config, ...config };
    this.clock.updateTickMs(this.config.tickMs);
    this.memoryManager.updateConfig(this.config);
    this.scheduler = this.createScheduler(this.schedulerType, this.config);
  }

  setScheduler(type: SchedulerType): void {
    this.schedulerType = type;
    this.scheduler = this.createScheduler(type, this.config);
  }

  loadWorkload(definitions: WorkloadDefinition[], reset = true): SimProcess[] {
    if (reset) {
      this.reset();
    }

    const created = this.processManager.loadWorkload(definitions);
    const time = this.clock.now();

    for (const process of created) {
      const pagesRequired = this.computePagesForProcess(process);
      this.memoryManager.registerProcess(process.pid, pagesRequired);
      this.emit(
        "PROCESS_CREATED",
        { pid: process.pid, name: process.name, pagesRequired },
        time
      );
      this.processManager.enqueueReady(process);
      this.emit(
        "PROCESS_STATE_CHANGED",
        { pid: process.pid, state: process.state },
        time
      );
    }

    return created;
  }

  start(): void {
    if (this.running) {
      return;
    }

    this.running = true;
    this.emit("SIMULATION_STARTED", { tickMs: this.config.tickMs }, this.clock.now());

    this.timer = setInterval(() => {
      this.step();
    }, this.config.tickMs);
  }

  stop(): void {
    if (!this.running) {
      return;
    }

    this.running = false;

    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    this.emit("SIMULATION_STOPPED", { time: this.clock.now() }, this.clock.now());
  }

  step(): void {
    const time = this.clock.tick();
    const tickIndex = Math.floor(time / this.config.tickMs);
    const readyQueue = this.processManager.getReadyQueue();
    const currentRunning = this.processManager.getRunning();
    const selected = this.scheduler.select(readyQueue, currentRunning);
    const switched = selected?.pid !== currentRunning?.pid;

    if (selected && switched) {
      if (currentRunning) {
        currentRunning.state = "ready";
        readyQueue.push(currentRunning);
        this.emit(
          "PROCESS_STATE_CHANGED",
          { pid: currentRunning.pid, state: currentRunning.state },
          time
        );
      }

      const selectedIndex = readyQueue.findIndex(
        (process) => process.pid === selected.pid
      );
      if (selectedIndex >= 0) {
        readyQueue.splice(selectedIndex, 1);
      }

      selected.state = "running";
      this.processManager.setRunning(selected);

      this.emit(
        "PROCESS_STATE_CHANGED",
        { pid: selected.pid, state: selected.state },
        time
      );
    } else if (!selected) {
      this.processManager.setRunning(null);
    }

    this.emit(
      "SCHEDULER_DECISION",
      {
        algorithm: this.scheduler.name,
        selectedPid: selected?.pid ?? null,
        switched
      },
      time
    );

    const running = this.processManager.getRunning();
    if (running) {
      this.memoryManager.accessPage(running.pid, tickIndex, time);
      running.remainingTime = Math.max(0, running.remainingTime - 1);
      this.emit(
        "CPU_TICK",
        {
          running: true,
          runningPid: running.pid,
          remainingTime: running.remainingTime
        },
        time
      );

      if (running.remainingTime === 0) {
        running.state = "terminated";
        this.emit(
          "PROCESS_STATE_CHANGED",
          { pid: running.pid, state: running.state },
          time
        );
        this.memoryManager.releaseProcess(running.pid, time);
        this.processManager.setRunning(null);
      }
    } else {
      this.emit("CPU_TICK", { running: false, runningPid: null }, time);
    }
  }

  reset(): void {
    this.stop();
    this.clock.reset();
    this.metrics.reset();
    this.scheduler.reset();
    this.processManager.reset();
    this.memoryManager.reset();
    this.eventBus.clear();
    this.emit("SIMULATION_RESET", { time: this.clock.now() }, this.clock.now());
  }

  private computePagesForProcess(process: SimProcess): number {
    const basePages = Math.max(1, Math.ceil(process.burstTime / 2));
    const priorityBoost = Math.max(0, 3 - process.priority);
    return basePages + priorityBoost;
  }

  private createScheduler(type: SchedulerType, config: SimulationConfig): Scheduler {
    if (type === "fcfs") {
      return new FcfsScheduler();
    }

    if (type === "sjf") {
      return new SjfScheduler();
    }

    if (type === "priority") {
      return new PriorityScheduler();
    }

    return new RoundRobinScheduler(config.quantum);
  }

  private emit(type: EventType, payload: unknown, time: number): void {
    this.eventBus.emit({ type, time, payload });
  }
}
