import type {
  PageReplacement,
  SchedulerType,
  SimulationConfig,
  SimulationEvent,
  SimulationMetrics
} from "@nexusos/shared";
import { InfoTip } from "./InfoTip";

interface RightPanelProps {
  status: "idle" | "running" | "paused";
  events: SimulationEvent[];
  config: SimulationConfig;
  schedulerType: SchedulerType;
  metrics: SimulationMetrics;
  onSchedulerChange: (type: SchedulerType) => void;
  onConfigChange: (config: Partial<SimulationConfig>) => void;
}

const schedulerInfo: Record<SchedulerType, { label: string; tagline: string; explanation: string }> = {
  fcfs: {
    label: "FCFS — First Come, First Served",
    tagline: "Simplest. Whoever arrived first runs to completion.",
    explanation:
      "No interruption. The first process in line owns the CPU until it finishes. Easy to understand but slow processes hold up everyone behind them (the 'convoy effect')."
  },
  "round-robin": {
    label: "Round Robin",
    tagline: "Fair. Each process gets a small time slice in turn.",
    explanation:
      "The CPU rotates between processes, giving each one a fixed quantum (time slice). If a process is not finished when its slice ends, it goes back to the end of the queue. Great for responsiveness."
  },
  sjf: {
    label: "SJF — Shortest Job First",
    tagline: "Picks the process with the least work left.",
    explanation:
      "Optimal for average waiting time when burst times are known. Long jobs can starve if shorter ones keep arriving."
  },
  priority: {
    label: "Priority",
    tagline: "Lowest priority number wins (most important).",
    explanation:
      "Each process has a priority. The scheduler always runs the most important one. Lower-priority work may starve if higher-priority work keeps arriving."
  }
};

const replacementInfo: Record<PageReplacement, { label: string; explanation: string }> = {
  fifo: {
    label: "FIFO — First In, First Out",
    explanation:
      "When RAM is full and a new page is needed, evict the page that was loaded earliest. Simple but can throw out pages that are still useful."
  },
  lru: {
    label: "LRU — Least Recently Used",
    explanation:
      "Evict the page that has not been touched for the longest time. Usually keeps useful pages longer, at the cost of bookkeeping."
  }
};

const formatFloat = (value: number) => (Number.isFinite(value) ? value.toFixed(2) : "0.00");

export function RightPanel({
  status,
  events,
  config,
  schedulerType,
  metrics,
  onSchedulerChange,
  onConfigChange
}: RightPanelProps) {
  const schedulerEvents = events.filter((event) => event.type === "SCHEDULER_DECISION").length;
  const processEvents = events.filter((event) => event.type === "PROCESS_STATE_CHANGED").length;
  const pageFaults = events.filter((event) => event.type === "PAGE_FAULT").length;
  const disabled = status === "running";
  const scheduler = schedulerInfo[schedulerType];

  return (
    <aside className="panel flex flex-col gap-4 p-5">
      <div>
        <p className="panel-heading">Configuration</p>
        <h3 className="text-lg font-semibold">Live Session</h3>
        <p className="text-xs text-ink/60">
          These dials control the simulation. Stop first to change them.
        </p>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center text-ink/60">
            Status
            <InfoTip label="Status">
              <strong>Idle</strong> = nothing running. <strong>Running</strong> =
              CPU is ticking automatically. <strong>Paused</strong> = stopped
              but state preserved.
            </InfoTip>
          </span>
          <span className="font-semibold capitalize text-ink">{status}</span>
        </div>
        <div className="mt-3 grid gap-2 text-sm text-ink/70">
          <Row label="Scheduler decisions" value={schedulerEvents}>
            Count of times the scheduler picked a process to run. Increases by
            one each tick.
          </Row>
          <Row label="Process events" value={processEvents}>
            How many times any process changed state (new → ready → running →
            terminated).
          </Row>
          <Row label="Event backlog" value={events.length}>
            Total events the UI is holding (capped at the last 200). Use the
            sidebar to filter.
          </Row>
          <Row label="Page faults" value={pageFaults}>
            A <em>page fault</em> happens when a process needs data that is not
            currently in RAM. The OS must fetch it from disk.
          </Row>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="panel-heading flex items-center">
          Runtime Controls
          <InfoTip label="Runtime Controls">
            Switch algorithms and memory policies. Some controls are locked
            while the simulation is running — stop it first to change them.
          </InfoTip>
        </p>
        <div className="mt-3 grid gap-4 text-sm text-ink/70">
          <label className="grid gap-2">
            <span className="flex items-center text-xs uppercase tracking-[0.2em] text-ink/50">
              Scheduler
              <InfoTip label="Scheduler algorithm">
                The rule the OS uses to pick which ready process runs next.
                Each algorithm trades off fairness, throughput, and
                responsiveness differently.
              </InfoTip>
            </span>
            <select
              value={schedulerType}
              onChange={(event) => onSchedulerChange(event.target.value as SchedulerType)}
              disabled={disabled}
              className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {(Object.keys(schedulerInfo) as SchedulerType[]).map((value) => (
                <option key={value} value={value}>
                  {schedulerInfo[value].label}
                </option>
              ))}
            </select>
            <p className="text-xs text-ink/60">{scheduler.tagline}</p>
            <p className="text-[11px] leading-relaxed text-ink/50">{scheduler.explanation}</p>
          </label>

          <label className="grid gap-2">
            <span className="flex items-center text-xs uppercase tracking-[0.2em] text-ink/50">
              Page replacement
              <InfoTip label="Page replacement policy">
                When RAM is full and a new memory page is needed, the OS must
                evict an existing one. This setting picks the rule.
              </InfoTip>
            </span>
            <select
              value={config.pageReplacement}
              onChange={(event) =>
                onConfigChange({ pageReplacement: event.target.value as PageReplacement })
              }
              disabled={disabled}
              className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {(Object.keys(replacementInfo) as PageReplacement[]).map((value) => (
                <option key={value} value={value}>
                  {replacementInfo[value].label}
                </option>
              ))}
            </select>
            <p className="text-[11px] leading-relaxed text-ink/50">
              {replacementInfo[config.pageReplacement].explanation}
            </p>
          </label>

          <label className="grid gap-2">
            <span className="flex items-center text-xs uppercase tracking-[0.2em] text-ink/50">
              Tick speed: {config.tickMs} ms
              <InfoTip label="Tick speed">
                How long one simulated CPU tick takes in real time. Lower =
                faster animation. The simulation's internal time advances by
                this amount per step.
              </InfoTip>
            </span>
            <input
              type="range"
              min={50}
              max={1000}
              step={50}
              value={config.tickMs}
              onChange={(event) => onConfigChange({ tickMs: Number(event.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-ink/40">
              <span>Fast (50 ms)</span>
              <span>Slow (1000 ms)</span>
            </div>
          </label>

          <label className="grid gap-2">
            <span className="flex items-center text-xs uppercase tracking-[0.2em] text-ink/50">
              Quantum: {config.quantum} {config.quantum === 1 ? "tick" : "ticks"}
              <InfoTip label="Time quantum">
                Only used by Round Robin. The number of consecutive ticks one
                process gets before being pushed to the back of the queue.
                Smaller quantum = more switching = fairer but more overhead.
              </InfoTip>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={config.quantum}
              onChange={(event) => onConfigChange({ quantum: Number(event.target.value) })}
              disabled={disabled || schedulerType !== "round-robin"}
              className="w-full disabled:opacity-50"
            />
            {schedulerType !== "round-robin" ? (
              <p className="text-[11px] text-ink/40">
                (Switch to Round Robin to use the quantum.)
              </p>
            ) : null}
          </label>

          <p className="text-xs text-ink/50">
            {disabled
              ? "Stop the simulation to change locked settings."
              : "Tweak freely — your settings apply on the next Start."}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="panel-heading flex items-center">
          Memory
          <InfoTip label="Memory model">
            The simulator pretends RAM is split into fixed-size pages. Each
            process needs some pages to run. If RAM is full, the page
            replacement policy decides what to kick out.
          </InfoTip>
        </p>
        <div className="mt-3 grid gap-2 text-sm text-ink/70">
          <Row label="Total RAM" value={`${config.totalMemory} MB`}>
            Total pretend RAM available across all processes.
          </Row>
          <Row label="Page size" value={`${config.pageSize} KB`}>
            RAM is split into chunks called <em>pages</em> of this size. The
            smaller the page, the more bookkeeping but less wasted space.
          </Row>
          <Row label="Replacement" value={replacementInfo[config.pageReplacement].label.split(" — ")[0]}>
            The policy used when an eviction is needed.
          </Row>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="panel-heading flex items-center">
          Metrics
          <InfoTip label="Performance metrics">
            Numbers an OS researcher cares about. They tell you how well your
            chosen scheduler and memory settings are doing.
          </InfoTip>
        </p>
        <div className="mt-3 grid gap-2 text-sm text-ink/70">
          <Row
            label="CPU utilization"
            value={`${formatFloat(metrics.cpuUtilization)}%`}
          >
            % of ticks where the CPU was actually running a process (instead of
            sitting idle). Higher is generally better.
          </Row>
          <Row label="Throughput" value={`${formatFloat(metrics.throughput)} /s`}>
            How many processes finish per simulated second.
          </Row>
          <Row
            label="Avg. waiting time"
            value={`${formatFloat(metrics.averageWaitingTime)} ms`}
          >
            On average, how long each process sat in the ready queue waiting
            for its turn on the CPU.
          </Row>
          <Row
            label="Avg. turnaround"
            value={`${formatFloat(metrics.averageTurnaroundTime)} ms`}
          >
            On average, total time from a process being created to finishing
            (waiting + running).
          </Row>
          <Row label="Context switches" value={metrics.contextSwitches}>
            How many times the CPU stopped one process and started another. Too
            many switches hurts performance.
          </Row>
          <Row label="Page faults" value={metrics.pageFaults}>
            How many times a process needed memory that was not in RAM, forcing
            a load from disk.
          </Row>
        </div>
      </div>
    </aside>
  );
}

interface RowProps {
  label: string;
  value: number | string;
  children: React.ReactNode;
}

function Row({ label, value, children }: RowProps) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center">
        {label}
        <InfoTip label={label}>{children}</InfoTip>
      </span>
      <span className="font-semibold text-ink">{value}</span>
    </div>
  );
}
