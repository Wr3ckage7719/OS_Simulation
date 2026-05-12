import type { EventBus } from "../core/event-bus";

export class FileSystemSimulator {
  constructor(private readonly eventBus: EventBus) {}

  recordOperation(operation: string, path: string, time: number): void {
    this.eventBus.emit({
      type: "DEVICE_INTERRUPT",
      time,
      payload: { device: "disk", operation, path }
    });
  }
}
