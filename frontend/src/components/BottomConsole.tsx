import type { SimulationEvent } from "@nexusos/shared";

interface BottomConsoleProps {
  events: SimulationEvent[];
}

export function BottomConsole({ events }: BottomConsoleProps) {
  const recent = [...events].slice(-12).reverse();

  return (
    <section className="panel p-4">
      <div className="flex items-center justify-between">
        <p className="panel-heading">Console</p>
        <span className="text-xs text-ink/50">Latest events</span>
      </div>
      <div className="mt-3 rounded-xl bg-slate-950/90 p-3 font-mono text-xs text-slate-200">
        {recent.length === 0 ? (
          <p className="text-slate-400">Awaiting simulation events...</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((event, index) => (
              <li key={`${event.type}-${index}`} className="flex gap-3">
                <span className="text-slate-500">{event.time}ms</span>
                <span className="text-amber-200">{event.type}</span>
                <span className="text-slate-300">
                  {JSON.stringify(event.payload)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
