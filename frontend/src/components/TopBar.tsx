type Status = "idle" | "running" | "paused";

interface TopBarProps {
  status: Status;
  time: number;
  onStart: () => void;
  onStop: () => void;
  onStep: () => void;
}

const statusStyles: Record<Status, { label: string; dot: string }> = {
  idle: { label: "Idle", dot: "bg-slate-400" },
  running: { label: "Running", dot: "bg-emerald-500" },
  paused: { label: "Paused", dot: "bg-amber-500" }
};

export function TopBar({ status, time, onStart, onStop, onStep }: TopBarProps) {
  const statusStyle = statusStyles[status];

  return (
    <header className="panel flex flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lg font-semibold text-white">
          N
        </div>
        <div>
          <p className="panel-heading">NexusOS Lab</p>
          <h1 className="text-2xl font-semibold">Simulation Control Deck</h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-full bg-fog/70 px-3 py-1 text-sm">
          <span className={`status-dot ${statusStyle.dot}`} />
          <span className="font-medium">{statusStyle.label}</span>
        </div>
        <div className="rounded-full bg-fog/70 px-3 py-1 text-sm font-medium">
          Time: {time} ms
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onStart}
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-panel transition hover:-translate-y-0.5"
          >
            Start
          </button>
          <button
            type="button"
            onClick={onStep}
            className="rounded-full border border-ink/20 bg-white px-4 py-2 text-sm font-semibold text-ink shadow-panel transition hover:-translate-y-0.5"
          >
            Step
          </button>
          <button
            type="button"
            onClick={onStop}
            className="rounded-full border border-ink/20 bg-white px-4 py-2 text-sm font-semibold text-ink shadow-panel transition hover:-translate-y-0.5"
          >
            Stop
          </button>
        </div>
      </div>
    </header>
  );
}
