import { useEffect, useMemo, useState } from "react";
import type { SimulationEvent, WorkloadDefinition } from "@nexusos/shared";

const sampleWorkload: WorkloadDefinition[] = [
  { name: "Kernel Init", burstTime: 6, priority: 1 },
  { name: "Memory Scan", burstTime: 4, priority: 2 },
  { name: "User Login", burstTime: 5, priority: 3 },
  { name: "IO Flush", burstTime: 3, priority: 2 }
];

export function useSimulation() {
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [status, setStatus] = useState<"idle" | "running" | "paused">("idle");
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!window.nexusos) {
      return;
    }

    return window.nexusos.onEvent((event) => {
      setEvents((current) => [...current.slice(-199), event]);

      if (event.type === "CPU_TICK") {
        setTime(event.time);
      }

      if (event.type === "SIMULATION_STARTED") {
        setStatus("running");
      }

      if (event.type === "SIMULATION_STOPPED") {
        setStatus("paused");
      }
    });
  }, []);

  const actions = useMemo(() => {
    return {
      start: () => {
        if (window.nexusos?.loadWorkload && events.length === 0) {
          window.nexusos.loadWorkload(sampleWorkload);
        }
        window.nexusos?.start();
      },
      stop: () => window.nexusos?.stop(),
      step: () => window.nexusos?.step()
    };
  }, [events.length]);

  return { events, status, time, actions };
}
