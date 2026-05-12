import type { EventBus } from "../core/event-bus";

export class DeviceManager {
  constructor(private readonly eventBus: EventBus) {}

  interrupt(device: string, detail: string, time: number): void {
    this.eventBus.emit({
      type: "DEVICE_INTERRUPT",
      time,
      payload: { device, detail }
    });
  }
}
