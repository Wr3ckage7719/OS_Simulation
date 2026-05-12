import type { SimulationConfig } from "@nexusos/shared";
import type { EventBus } from "../core/event-bus";

interface Frame {
  pid: number;
  page: number;
}

export class MemoryManager {
  private frames: Array<Frame | null> = [];
  private frameQueue: number[] = [];
  private pageTable = new Map<number, Set<number>>();
  private processPages = new Map<number, number>();
  private pageSize = 1;
  private totalFrames = 0;

  constructor(private readonly eventBus: EventBus, config: SimulationConfig) {
    this.configure(config);
    this.reset();
  }

  updateConfig(config: SimulationConfig): void {
    this.configure(config);
    this.reset();
  }

  registerProcess(pid: number, pagesRequired: number): void {
    this.processPages.set(pid, Math.max(1, pagesRequired));
    if (!this.pageTable.has(pid)) {
      this.pageTable.set(pid, new Set());
    }
  }

  accessPage(pid: number, tickIndex: number, time: number): void {
    const pagesRequired = this.processPages.get(pid) ?? 1;
    const page = (tickIndex + pid) % pagesRequired;
    const loadedPages = this.pageTable.get(pid) ?? new Set<number>();

    if (loadedPages.has(page)) {
      return;
    }

    this.pageFault(pid, page, time);
    const frameIndex = this.reserveFrame(pid, page, time);

    loadedPages.add(page);
    this.pageTable.set(pid, loadedPages);

    this.emitAllocated(pid, page, frameIndex, time);
  }

  releaseProcess(pid: number, time: number): void {
    this.processPages.delete(pid);
    this.pageTable.delete(pid);

    this.frames.forEach((frame, index) => {
      if (frame && frame.pid === pid) {
        this.frames[index] = null;
        this.frameQueue = this.frameQueue.filter((queued) => queued !== index);
        this.emitFreed(frame.pid, frame.page, index, time);
      }
    });
  }

  reset(): void {
    this.frames = Array.from({ length: this.totalFrames }, () => null);
    this.frameQueue = [];
    this.pageTable.clear();
    this.processPages.clear();
  }

  allocate(pid: number, bytes: number, time: number): void {
    this.eventBus.emit({
      type: "MEMORY_ALLOCATED",
      time,
      payload: { pid, bytes }
    });
  }

  free(pid: number, time: number): void {
    this.eventBus.emit({
      type: "MEMORY_FREED",
      time,
      payload: { pid }
    });
  }

  pageFault(pid: number, page: number, time: number): void {
    this.eventBus.emit({
      type: "PAGE_FAULT",
      time,
      payload: { pid, page }
    });
  }

  private configure(config: SimulationConfig): void {
    const safePageSize = Math.max(1, config.pageSize);
    const rawFrames = Math.floor(config.totalMemory / safePageSize);
    this.totalFrames = Math.max(4, rawFrames || 0);
    this.pageSize = safePageSize;
  }

  private reserveFrame(pid: number, page: number, time: number): number {
    const freeIndex = this.frames.findIndex((frame) => frame === null);
    if (freeIndex >= 0) {
      this.frames[freeIndex] = { pid, page };
      this.frameQueue.push(freeIndex);
      return freeIndex;
    }

    const evictIndex = this.frameQueue.shift();
    const index = evictIndex ?? 0;
    const evicted = this.frames[index];

    if (evicted) {
      const pages = this.pageTable.get(evicted.pid);
      pages?.delete(evicted.page);
      this.emitFreed(evicted.pid, evicted.page, index, time);
    }

    this.frames[index] = { pid, page };
    this.frameQueue.push(index);
    return index;
  }

  private emitAllocated(pid: number, page: number, frame: number, time: number): void {
    const bytes = this.pageSize * 1024;
    this.eventBus.emit({
      type: "MEMORY_ALLOCATED",
      time,
      payload: { pid, page, frame, bytes }
    });
  }

  private emitFreed(pid: number, page: number, frame: number, time: number): void {
    const bytes = this.pageSize * 1024;
    this.eventBus.emit({
      type: "MEMORY_FREED",
      time,
      payload: { pid, page, frame, bytes }
    });
  }
}
