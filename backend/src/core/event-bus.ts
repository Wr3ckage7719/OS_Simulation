import type { EventType, SimulationEvent } from "@nexusos/shared";

export type EventHandler = (event: SimulationEvent) => void;

export class EventBus {
  private listeners = new Map<EventType, Set<EventHandler>>();
  private anyListeners = new Set<EventHandler>();
  private log: SimulationEvent[] = [];
  private recording = true;

  on(type: EventType, handler: EventHandler): () => void {
    const set = this.listeners.get(type) ?? new Set<EventHandler>();
    set.add(handler);
    this.listeners.set(type, set);

    return () => {
      set.delete(handler);
      if (set.size === 0) {
        this.listeners.delete(type);
      }
    };
  }

  onAny(handler: EventHandler): () => void {
    this.anyListeners.add(handler);
    return () => {
      this.anyListeners.delete(handler);
    };
  }

  emit(event: SimulationEvent): void {
    if (this.recording) {
      this.log.push(event);
    }

    const listeners = this.listeners.get(event.type);
    if (listeners) {
      for (const handler of listeners) {
        handler(event);
      }
    }

    for (const handler of this.anyListeners) {
      handler(event);
    }
  }

  getRecordedEvents(): SimulationEvent[] {
    return [...this.log];
  }

  clear(): void {
    this.log = [];
  }

  setRecording(enabled: boolean): void {
    this.recording = enabled;
  }
}
