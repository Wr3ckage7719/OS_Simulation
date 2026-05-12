import { InfoTip } from "./InfoTip";

type Status = "idle" | "running" | "paused";

interface TopBarProps {
  status: Status;
  time: number;
  onStart: () => void;
  onStop: () => void;
  onStep: () => void;
  onReset: () => void;
}

const statusStyles: Record<Status, { label: string; dot: string; description: string }> = {
  idle: {
    label: "Idle",
    dot: "bg-slate-400",
    description: "No workload is running. Press Start or Step to begin."
  },
  running: {
    label: "Running",
    dot: "bg-emerald-500",
    description: "The pretend CPU is ticking automatically. Events flow into the console."
  },
  paused: {
    label: "Paused",
    dot: "bg-amber-500",
    description: "The simulation is stopped but keeps its state. Press Start to resume or Reset to clear."
  }
};

export function TopBar({ status, time, onStart, onStop, onStep, onReset }: TopBarProps) {
  const statusStyle = statusStyles[status];
  const isRunning = status === "running";
  const isIdle = status === "idle";

  return (
    <header className="panel flex flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lg font-semibold text-white">
          N
        </div>
        <div>
          <p className="panel-heading">NexusOS Lab</p>
          <h1 className="text-2xl font-semibold">Simulation Control Deck</h1>
          <p className="text-xs text-ink/60">
            Pretend CPU, pretend memory, real lessons in how an OS works.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          className="flex items-center gap-2 rounded-full bg-fog/70 px-3 py-1 text-sm"
          title={statusStyle.description}
        >
          <span className={`status-dot ${statusStyle.dot}`} />
          <span className="font-medium">{statusStyle.label}</span>
          <InfoTip label="Simulation status">
            {statusStyle.description}
          </InfoTip>
        </div>
        <div className="flex items-center rounded-full bg-fog/70 px-3 py-1 text-sm font-medium">
          <span>Time: {time} ms</span>
          <InfoTip label="Simulated time">
            How long the pretend CPU has been running, measured in milliseconds.
            One <em>tick</em> equals the tick length you set (default 250 ms).
          </InfoTip>
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionButton
            onClick={onStart}
            disabled={isRunning}
            tone="primary"
            label="Start"
            tooltipTitle="Start the simulation"
            tooltip="Loads the sample workload (if needed) and begins ticking automatically until you press Stop."
          />
          <ActionButton
            onClick={onStep}
            disabled={isRunning}
            label="Step"
            tooltipTitle="Advance by one tick"
            tooltip="Run a single CPU tick. Great for watching exactly what the scheduler picks at each moment."
          />
          <ActionButton
            onClick={onStop}
            disabled={!isRunning}
            label="Stop"
            tooltipTitle="Pause the simulation"
            tooltip="Pauses the ticking. State is kept, so you can resume with Start or inspect what is in the queues."
          />
          <ActionButton
            onClick={onReset}
            disabled={isIdle && time === 0}
            label="Reset"
            tooltipTitle="Reset everything"
            tooltip="Clears all events, processes, and metrics so you can try a different configuration from scratch."
          />
        </div>
      </div>
    </header>
  );
}

interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  tone?: "primary" | "secondary";
  label: string;
  tooltipTitle: string;
  tooltip: string;
}

function ActionButton({
  onClick,
  disabled,
  tone = "secondary",
  label,
  tooltipTitle,
  tooltip
}: ActionButtonProps) {
  const base =
    tone === "primary"
      ? "bg-ink text-white"
      : "border border-ink/20 bg-white text-ink";
  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={tooltipTitle}
        className={`rounded-full ${base} px-4 py-2 text-sm font-semibold shadow-panel transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0`}
      >
        {label}
      </button>
      <span className="-ml-1">
        <InfoTip label={tooltipTitle}>{tooltip}</InfoTip>
      </span>
    </div>
  );
}
