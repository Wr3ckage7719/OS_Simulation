import type { SimulationEvent } from "@nexusos/shared";
import { GanttTimeline } from "./GanttTimeline";
import { ReadyQueue } from "./ReadyQueue";

interface WorkspaceProps {
  events: SimulationEvent[];
}

export function Workspace({ events }: WorkspaceProps) {
  const cpuTicks = events.filter((event) => event.type === "CPU_TICK").length;

  return (
    <section className="panel flex min-h-[360px] flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="panel-heading">Workspace</p>
          <h2 className="text-xl font-semibold">Kernel Visualization</h2>
        </div>
        <div className="flex items-center gap-3 text-sm text-ink/60">
          <span>Ticks: {cpuTicks}</span>
          <span>Events: {events.length}</span>
        </div>
      </div>

      <div className="grid flex-1 gap-4 lg:grid-cols-2">
        <div className="grid-surface rounded-2xl border border-ink/10 bg-fog/70 p-4">
          <p className="panel-heading">CPU Timeline</p>
          <GanttTimeline events={events} />
        </div>
        <div className="grid-surface rounded-2xl border border-ink/10 bg-fog/70 p-4">
          <p className="panel-heading">Queue Flow</p>
          <ReadyQueue events={events} />
        </div>
      </div>
    </section>
  );
}
