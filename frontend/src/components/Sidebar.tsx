import type { EventType } from "@nexusos/shared";
import { InfoTip } from "./InfoTip";

export type ModuleFilter =
  | "all"
  | "scheduler"
  | "memory"
  | "filesystem"
  | "devices"
  | "security"
  | "monitor";

interface ModuleInfo {
  id: ModuleFilter;
  label: string;
  description: string;
  matches: EventType[];
}

export const MODULES: ModuleInfo[] = [
  {
    id: "all",
    label: "All Activity",
    description:
      "Show everything the simulator emits: ticks, processes, scheduler decisions, memory, devices.",
    matches: []
  },
  {
    id: "scheduler",
    label: "Scheduler",
    description:
      "The decision-maker. Picks which ready process gets the CPU at every tick. Pick the algorithm in the right panel.",
    matches: ["SCHEDULER_DECISION", "CPU_TICK", "PROCESS_STATE_CHANGED", "PROCESS_CREATED"]
  },
  {
    id: "memory",
    label: "Memory",
    description:
      "Tracks RAM pages: when a process is allocated frames, freed, or hits a page fault (data not in RAM).",
    matches: ["MEMORY_ALLOCATED", "MEMORY_FREED", "PAGE_FAULT"]
  },
  {
    id: "filesystem",
    label: "File System",
    description:
      "Disk read/write activity. In this simulator it surfaces as device interrupts tagged with operations.",
    matches: ["DEVICE_INTERRUPT"]
  },
  {
    id: "devices",
    label: "Devices",
    description:
      "Hardware events from pretend peripherals: disks, network cards, timers signalling the CPU.",
    matches: ["DEVICE_INTERRUPT"]
  },
  {
    id: "security",
    label: "Security",
    description:
      "Audit log of permission checks. A real OS would block unauthorized actions here.",
    matches: ["SECURITY_AUDIT"]
  },
  {
    id: "monitor",
    label: "Monitor",
    description:
      "Lifecycle events: simulation started, stopped, reset, and deadlock detections.",
    matches: ["SIMULATION_STARTED", "SIMULATION_STOPPED", "SIMULATION_RESET", "DEADLOCK_DETECTED"]
  }
];

interface SidebarProps {
  active: ModuleFilter;
  onChange: (filter: ModuleFilter) => void;
}

export function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="panel p-4">
      <div className="mb-3 flex items-center">
        <p className="panel-heading">Modules</p>
        <InfoTip label="Modules">
          A real operating system is built from layers like the scheduler,
          memory manager, file system, and so on. Click any module here to
          filter the bottom console to just that module's events.
        </InfoTip>
      </div>
      <ul className="space-y-2">
        {MODULES.map((module) => {
          const selected = module.id === active;
          return (
            <li key={module.id}>
              <button
                type="button"
                onClick={() => onChange(module.id)}
                title={module.description}
                className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                  selected
                    ? "border-ink/50 bg-ink text-white shadow-panel"
                    : "border-ink/10 bg-white/70 text-ink hover:border-ink/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{module.label}</span>
                  {selected ? (
                    <span className="text-[10px] uppercase tracking-[0.2em] opacity-80">
                      Active
                    </span>
                  ) : null}
                </div>
                <p
                  className={`mt-1 text-[11px] leading-snug ${
                    selected ? "text-white/75" : "text-ink/55"
                  }`}
                >
                  {module.description}
                </p>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
