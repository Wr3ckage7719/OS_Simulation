import { describe, expect, it } from "vitest";
import { MemoryManager } from "../src/memory/memory-manager";
import { EventBus } from "../src/core/event-bus";
import type { SimulationConfig, SimulationEvent } from "@nexusos/shared";

const config: SimulationConfig = {
  tickMs: 250,
  quantum: 2,
  totalMemory: 8,
  pageSize: 2
};

describe("MemoryManager", () => {
  it("emits page faults and evictions when frames are full", () => {
    const bus = new EventBus();
    const events: SimulationEvent[] = [];

    bus.onAny((event) => events.push(event));

    const manager = new MemoryManager(bus, config);
    manager.registerProcess(1, 6);

    for (let tick = 0; tick < 6; tick += 1) {
      manager.accessPage(1, tick, tick * config.tickMs);
    }

    const faults = events.filter((event) => event.type === "PAGE_FAULT");
    const frees = events.filter((event) => event.type === "MEMORY_FREED");
    const allocs = events.filter((event) => event.type === "MEMORY_ALLOCATED");

    expect(faults.length).toBe(6);
    expect(allocs.length).toBeGreaterThanOrEqual(4);
    expect(frees.length).toBeGreaterThan(0);
  });
});
