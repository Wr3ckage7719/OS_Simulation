import type { SimulationEvent } from "@nexusos/shared";
import { GanttTimeline } from "./GanttTimeline";
import { ReadyQueue } from "./ReadyQueue";
import { InfoTip } from "./InfoTip";

interface WorkspaceProps {
  events: SimulationEvent[];
}

export function Workspace({ events }: WorkspaceProps) {
  const cpuTicks = events.filter((event) => event.type === "CPU_TICK").length;
  const hasActivity = cpuTicks > 0;

  return (
    <section className="panel flex min-h-[360px] flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="panel-heading">Workspace</p>
          <h2 className="text-xl font-semibold">Kernel Visualization</h2>
          <p className="text-xs text-ink/60">
            Two views of the same story: who ran when (left) and who is waiting
            (right).
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-ink/60">
          <span className="flex items-center">
            Ticks: <strong className="ml-1 text-ink">{cpuTicks}</strong>
            <InfoTip label="Ticks">
              The number of CPU steps that have happened. One tick = one
              decision + one unit of work done by the selected process.
            </InfoTip>
          </span>
          <span className="flex items-center">
            Events: <strong className="ml-1 text-ink">{events.length}</strong>
            <InfoTip label="Events">
              Every interesting thing the simulator emits (a tick, a state
              change, a page fault, etc.). The console at the bottom shows the
              latest.
            </InfoTip>
          </span>
        </div>
      </div>

      <div className="grid flex-1 gap-4 lg:grid-cols-2">
        <div className="grid-surface rounded-2xl border border-ink/10 bg-fog/70 p-4">
          <p className="panel-heading flex items-center">
            CPU Timeline (Gantt)
            <InfoTip label="Gantt timeline">
              A horizontal bar that grows left to right as the CPU ticks. Each
              colored block is a process running for some number of ticks.
              Grey = the CPU was idle. This is the classic way to compare
              scheduling algorithms.
            </InfoTip>
          </p>
          <p className="mt-1 text-[11px] text-ink/55">
            Each block is one process holding the CPU. Width = ticks it ran.
          </p>
          <GanttTimeline events={events} />
        </div>
        <div className="grid-surface rounded-2xl border border-ink/10 bg-fog/70 p-4">
          <p className="panel-heading flex items-center">
            Ready Queue
            <InfoTip label="Ready queue">
              Processes that are ready to run but have not been picked yet.
              The scheduler keeps choosing from this list. The highlighted
              chip (when present) is the one currently on the CPU.
            </InfoTip>
          </p>
          <p className="mt-1 text-[11px] text-ink/55">
            Loaded but waiting their turn. The highlighted one is running now.
          </p>
          <ReadyQueue events={events} />
        </div>
      </div>

      {!hasActivity ? (
        <div className="rounded-xl border border-dashed border-ink/15 bg-white/60 p-3 text-center text-xs text-ink/60">
          Tip: press <strong>Start</strong> in the top bar to load a sample
          workload and watch the kernel come to life.
        </div>
      ) : null}
    </section>
  );
}
