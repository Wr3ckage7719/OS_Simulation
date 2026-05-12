import type { SimulationEvent } from "@nexusos/shared";

interface TimelineProps {
  events: SimulationEvent[];
}

interface Segment {
  pid: number | null;
  length: number;
}

const palette = ["#0f766e", "#0ea5e9", "#f59e0b", "#ef4444", "#6366f1"];

const getColor = (pid: number | null) => {
  if (pid === null) {
    return "#94a3b8";
  }

  return palette[(pid - 1) % palette.length] ?? palette[0];
};

export function GanttTimeline({ events }: TimelineProps) {
  const cpuTicks = events.filter((event) => event.type === "CPU_TICK");
  const totalTicks = cpuTicks.length;

  const nameByPid = new Map<number, string>();
  for (const event of events) {
    if (event.type === "PROCESS_CREATED") {
      const payload = event.payload as { pid?: number; name?: string };
      if (typeof payload.pid === "number" && payload.name) {
        nameByPid.set(payload.pid, payload.name);
      }
    }
  }

  const segments: Segment[] = [];
  let currentPid: number | null = null;
  let currentLength = 0;

  for (const event of cpuTicks) {
    const payload = event.payload as { runningPid?: number | null };
    const pid = typeof payload.runningPid === "number" ? payload.runningPid : null;

    if (pid === currentPid) {
      currentLength += 1;
      continue;
    }

    if (currentLength > 0) {
      segments.push({ pid: currentPid, length: currentLength });
    }

    currentPid = pid;
    currentLength = 1;
  }

  if (currentLength > 0) {
    segments.push({ pid: currentPid, length: currentLength });
  }

  const activePids = Array.from(
    new Set(cpuTicks.map((event) => {
      const payload = event.payload as { runningPid?: number | null };
      return typeof payload.runningPid === "number" ? payload.runningPid : null;
    }))
  ).filter((pid): pid is number => pid !== null);

  const markers = Math.min(totalTicks, 12);
  const markerStep = markers > 0 ? Math.ceil(totalTicks / markers) : 1;
  const markerValues = Array.from({ length: markers }, (_, index) => index * markerStep);

  return (
    <div className="mt-4 space-y-4">
      {totalTicks === 0 ? (
        <div className="flex h-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink/20 text-center text-sm text-ink/50">
          <span>No ticks yet.</span>
          <span className="text-xs text-ink/40">
            Press Start (top bar) to populate the timeline.
          </span>
        </div>
      ) : (
        <>
          <div className="flex h-12 overflow-hidden rounded-xl border border-ink/10 bg-white/80">
            {segments.map((segment, index) => (
              <div
                key={`${segment.pid ?? "idle"}-${index}`}
                className="flex items-center justify-center px-2 text-[11px] font-semibold text-white"
                style={{
                  flex: segment.length,
                  backgroundColor: getColor(segment.pid)
                }}
              >
                {segment.pid ? `P${segment.pid}` : "Idle"}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-ink/50">
            {markerValues.map((value) => (
              <span key={`marker-${value}`}>{value}</span>
            ))}
            <span>{totalTicks}</span>
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-2 text-xs text-ink/70">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          Idle
        </span>
        {activePids.map((pid) => (
          <span key={`legend-${pid}`} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: getColor(pid) }}
            />
            {nameByPid.get(pid) ?? `Process ${pid}`}
          </span>
        ))}
      </div>
    </div>
  );
}
