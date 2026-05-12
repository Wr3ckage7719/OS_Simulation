import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  SchedulerType,
  SimulationConfig,
  SimulationEvent,
  SimulationMetrics,
  WorkloadDefinition
} from "@nexusos/shared";

const sampleWorkload: WorkloadDefinition[] = [
  { name: "Kernel Init", burstTime: 6, priority: 1 },
  { name: "Memory Scan", burstTime: 4, priority: 2 },
  { name: "User Login", burstTime: 5, priority: 3 },
  { name: "IO Flush", burstTime: 3, priority: 2 }
];

const fallbackConfig: SimulationConfig = {
  tickMs: 250,
  quantum: 2,
  totalMemory: 1024,
  pageSize: 4,
  pageReplacement: "fifo"
};

const fallbackMetrics: SimulationMetrics = {
  cpuUtilization: 0,
  throughput: 0,
  averageWaitingTime: 0,
  averageTurnaroundTime: 0,
  contextSwitches: 0,
  pageFaults: 0
};

export function useSimulation() {
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [status, setStatus] = useState<"idle" | "running" | "paused">("idle");
  const [time, setTime] = useState(0);
  const [config, setConfig] = useState<SimulationConfig>(fallbackConfig);
  const [schedulerType, setSchedulerType] = useState<SchedulerType>("round-robin");
  const [metrics, setMetrics] = useState<SimulationMetrics>(fallbackMetrics);
  const [workloadLoaded, setWorkloadLoaded] = useState(false);

  const refreshMetrics = useCallback(async () => {
    if (!window.nexusos?.getMetrics) {
      return;
    }

    const nextMetrics = await window.nexusos.getMetrics();
    setMetrics(nextMetrics);
  }, []);

  useEffect(() => {
    if (!window.nexusos) {
      return;
    }

    let active = true;
    const loadDefaults = async () => {
      const [nextConfig, nextScheduler, nextMetrics] = await Promise.all([
        window.nexusos?.getConfig?.(),
        window.nexusos?.getScheduler?.(),
        window.nexusos?.getMetrics?.()
      ]);

      if (!active) {
        return;
      }

      if (nextConfig) {
        setConfig(nextConfig);
      }

      if (nextScheduler) {
        setSchedulerType(nextScheduler);
      }

      if (nextMetrics) {
        setMetrics(nextMetrics);
      }
    };

    void loadDefaults();

    const unsubscribe = window.nexusos.onEvent((event) => {
      if (event.type === "SIMULATION_RESET") {
        setEvents([]);
        setTime(0);
        setStatus("idle");
        setWorkloadLoaded(false);
        void refreshMetrics();
        return;
      }

      setEvents((current) => [...current.slice(-199), event]);

      if (event.type === "CPU_TICK") {
        setTime(event.time);
        void refreshMetrics();
      }

      if (event.type === "SIMULATION_STARTED") {
        setStatus("running");
      }

      if (event.type === "SIMULATION_STOPPED") {
        setStatus("paused");
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshMetrics]);

  const actions = useMemo(() => {
    return {
      start: async () => {
        if (!window.nexusos) {
          return;
        }

        if (!workloadLoaded && window.nexusos.loadWorkload) {
          await window.nexusos.loadWorkload(sampleWorkload);
          setWorkloadLoaded(true);
        }

        await window.nexusos.start();
      },
      stop: () => window.nexusos?.stop(),
      step: () => window.nexusos?.step(),
      reset: async () => {
        await window.nexusos?.reset?.();
        setEvents([]);
        setTime(0);
        setStatus("idle");
        setWorkloadLoaded(false);
        await refreshMetrics();
      },
      setScheduler: async (type: SchedulerType) => {
        if (!window.nexusos?.setScheduler) {
          return;
        }

        const nextType = await window.nexusos.setScheduler(type);
        setSchedulerType(nextType);
      },
      updateConfig: async (next: Partial<SimulationConfig>) => {
        if (!window.nexusos?.setConfig) {
          return;
        }

        const updated = await window.nexusos.setConfig(next);
        setConfig(updated);
      }
    };
  }, [refreshMetrics, workloadLoaded]);

  return { events, status, time, config, schedulerType, metrics, actions };
}
