import type { EventType, SimulationEvent } from "@nexusos/shared";
import { InfoTip } from "./InfoTip";
import { MODULES, type ModuleFilter } from "./Sidebar";

interface BottomConsoleProps {
  events: SimulationEvent[];
  filter: ModuleFilter;
  onClearFilter: () => void;
}

const eventInfo: Partial<Record<EventType, { label: string; tone: string; description: string }>> = {
  SIMULATION_STARTED: {
    label: "Simulation started",
    tone: "text-emerald-300",
    description: "The auto-ticker began running."
  },
  SIMULATION_STOPPED: {
    label: "Simulation stopped",
    tone: "text-amber-300",
    description: "Auto-ticking paused. State is kept."
  },
  SIMULATION_RESET: {
    label: "Simulation reset",
    tone: "text-rose-300",
    description: "Everything cleared back to zero."
  },
  CPU_TICK: {
    label: "CPU tick",
    tone: "text-sky-300",
    description: "One unit of work happened. The running process burned one tick."
  },
  PROCESS_CREATED: {
    label: "Process created",
    tone: "text-violet-300",
    description: "A new pretend program was added to the simulator."
  },
  PROCESS_STATE_CHANGED: {
    label: "Process state changed",
    tone: "text-violet-200",
    description: "A process moved between new/ready/running/waiting/terminated."
  },
  SCHEDULER_DECISION: {
    label: "Scheduler picked",
    tone: "text-amber-200",
    description: "The scheduler chose which ready process should get the CPU."
  },
  MEMORY_ALLOCATED: {
    label: "Memory allocated",
    tone: "text-emerald-200",
    description: "RAM pages were given to a process."
  },
  MEMORY_FREED: {
    label: "Memory freed",
    tone: "text-emerald-100",
    description: "RAM pages were returned to the pool."
  },
  PAGE_FAULT: {
    label: "Page fault",
    tone: "text-rose-300",
    description: "Process needed a memory page that was not in RAM."
  },
  DEVICE_INTERRUPT: {
    label: "Device interrupt",
    tone: "text-cyan-300",
    description: "Hardware (disk, timer, network) signalled the CPU."
  },
  DEADLOCK_DETECTED: {
    label: "Deadlock detected",
    tone: "text-rose-400",
    description: "Two or more processes are stuck waiting on each other forever."
  },
  SECURITY_AUDIT: {
    label: "Security audit",
    tone: "text-yellow-200",
    description: "A permission check or audit log entry was recorded."
  }
};

const matchesFilter = (filter: ModuleFilter, event: SimulationEvent): boolean => {
  if (filter === "all") {
    return true;
  }
  const module = MODULES.find((m) => m.id === filter);
  if (!module) {
    return true;
  }
  return module.matches.includes(event.type);
};

export function BottomConsole({ events, filter, onClearFilter }: BottomConsoleProps) {
  const filtered = events.filter((event) => matchesFilter(filter, event));
  const recent = [...filtered].slice(-25).reverse();
  const activeModule = MODULES.find((m) => m.id === filter);

  return (
    <section className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center">
          <p className="panel-heading">Console</p>
          <InfoTip label="Console">
            A live, scrolling log of every event the simulator emits. Newest at
            the top. Use the sidebar to filter by module.
          </InfoTip>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink/60">
          <span>
            Showing {recent.length} of {filtered.length} matching event
            {filtered.length === 1 ? "" : "s"}
          </span>
          {filter !== "all" ? (
            <button
              type="button"
              onClick={onClearFilter}
              className="rounded-full border border-ink/15 bg-white px-2 py-0.5 text-[11px] font-semibold text-ink/70 transition hover:border-ink/40 hover:text-ink"
            >
              Clear filter ({activeModule?.label})
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 max-h-64 overflow-auto rounded-xl bg-slate-950/90 p-3 font-mono text-xs text-slate-200">
        {recent.length === 0 ? (
          <p className="text-slate-400">
            {filter === "all"
              ? "Awaiting simulation events… press Start in the top bar."
              : `No ${activeModule?.label ?? ""} events yet. Try Start, or pick All Activity in the sidebar.`}
          </p>
        ) : (
          <ul className="space-y-2">
            {recent.map((event, index) => {
              const info = eventInfo[event.type];
              return (
                <li key={`${event.type}-${index}`} className="flex flex-wrap gap-3">
                  <span className="text-slate-500">{event.time}ms</span>
                  <span className={info?.tone ?? "text-amber-200"} title={info?.description}>
                    {info?.label ?? event.type}
                  </span>
                  <span className="text-slate-300">
                    {summarizePayload(event)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function summarizePayload(event: SimulationEvent): string {
  const payload = event.payload as Record<string, unknown> | undefined;
  if (!payload) {
    return "";
  }

  switch (event.type) {
    case "CPU_TICK": {
      const pid = payload.runningPid;
      if (typeof pid === "number") {
        const remaining = payload.remainingTime;
        return `running P${pid}${typeof remaining === "number" ? ` · ${remaining} ticks left` : ""}`;
      }
      return "CPU idle";
    }
    case "SCHEDULER_DECISION": {
      const pid = payload.selectedPid;
      const algo = payload.algorithm;
      return `${algo ?? "scheduler"} picked ${typeof pid === "number" ? `P${pid}` : "no one"}`;
    }
    case "PROCESS_CREATED": {
      return `P${payload.pid} "${payload.name}" needs ${payload.pagesRequired ?? "?"} pages`;
    }
    case "PROCESS_STATE_CHANGED": {
      return `P${payload.pid} → ${payload.state}`;
    }
    case "PAGE_FAULT": {
      return `P${payload.pid} faulted on page ${payload.page ?? "?"}`;
    }
    default:
      return JSON.stringify(payload);
  }
}
