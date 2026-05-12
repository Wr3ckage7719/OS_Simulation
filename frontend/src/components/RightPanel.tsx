import type { SimulationEvent } from "@nexusos/shared";

interface RightPanelProps {
  status: "idle" | "running" | "paused";
  events: SimulationEvent[];
}

export function RightPanel({ status, events }: RightPanelProps) {
  const schedulerEvents = events.filter((event) => event.type === "SCHEDULER_DECISION").length;
  const processEvents = events.filter((event) => event.type === "PROCESS_STATE_CHANGED").length;
  const pageFaults = events.filter((event) => event.type === "PAGE_FAULT").length;

  return (
    <aside className="panel flex flex-col gap-4 p-5">
      <div>
        <p className="panel-heading">Configuration</p>
        <h3 className="text-lg font-semibold">Live Session</h3>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink/60">Status</span>
          <span className="font-semibold capitalize text-ink">{status}</span>
        </div>
        <div className="mt-3 grid gap-2 text-sm text-ink/70">
          <div className="flex items-center justify-between">
            <span>Scheduler decisions</span>
            <span className="font-semibold text-ink">{schedulerEvents}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Process events</span>
            <span className="font-semibold text-ink">{processEvents}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Event backlog</span>
            <span className="font-semibold text-ink">{events.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Page faults</span>
            <span className="font-semibold text-ink">{pageFaults}</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="panel-heading">Scheduler</p>
        <div className="mt-3 text-sm text-ink/70">
          <p className="font-semibold text-ink">Round Robin</p>
          <p className="mt-1">Quantum: 2 ticks</p>
          <p>Tick length: 250 ms</p>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="panel-heading">Memory</p>
        <div className="mt-3 text-sm text-ink/70">
          <p>Total RAM: 1024 MB</p>
          <p>Page size: 4 KB</p>
        </div>
      </div>
    </aside>
  );
}
