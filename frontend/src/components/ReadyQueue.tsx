import type { SimulationEvent } from "@nexusos/shared";

interface ReadyQueueProps {
  events: SimulationEvent[];
}

interface QueueItem {
  pid: number;
  name: string;
}

const buildReadyQueue = (events: SimulationEvent[]): QueueItem[] => {
  const queue: number[] = [];
  const nameByPid = new Map<number, string>();

  for (const event of events) {
    if (event.type === "PROCESS_CREATED") {
      const payload = event.payload as { pid?: number; name?: string };
      if (typeof payload.pid === "number" && payload.name) {
        nameByPid.set(payload.pid, payload.name);
      }
    }

    if (event.type === "PROCESS_STATE_CHANGED") {
      const payload = event.payload as { pid?: number; state?: string };
      if (typeof payload.pid !== "number" || typeof payload.state !== "string") {
        continue;
      }

      const index = queue.indexOf(payload.pid);

      if (payload.state === "ready") {
        if (index >= 0) {
          queue.splice(index, 1);
        }
        queue.push(payload.pid);
      } else if (payload.state === "running" || payload.state === "terminated" || payload.state === "waiting") {
        if (index >= 0) {
          queue.splice(index, 1);
        }
      }
    }
  }

  return queue.map((pid) => ({
    pid,
    name: nameByPid.get(pid) ?? `Process ${pid}`
  }));
};

export function ReadyQueue({ events }: ReadyQueueProps) {
  const queue = buildReadyQueue(events);
  const lastTick = [...events].reverse().find((event) => event.type === "CPU_TICK");
  const runningPid = (() => {
    const payload = lastTick?.payload as { runningPid?: number | null } | undefined;
    return typeof payload?.runningPid === "number" ? payload.runningPid : null;
  })();

  return (
    <div className="mt-4">
      <div className="queue-track">
        {queue.length === 0 ? (
          <div className="text-sm text-ink/50">
            <p>Queue is empty.</p>
            <p className="mt-1 text-xs text-ink/40">
              Either nothing has been loaded yet, or every process is currently
              running or finished.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {queue.map((item) => (
              <div
                key={`queue-${item.pid}`}
                className={`queue-chip ${item.pid === runningPid ? "queue-chip-active" : ""}`}
              >
                <span
                  className={`text-[11px] uppercase tracking-[0.2em] ${
                    item.pid === runningPid ? "text-white/70" : "text-ink/50"
                  }`}
                >
                  P{item.pid}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    item.pid === runningPid ? "text-white" : "text-ink"
                  }`}
                >
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
