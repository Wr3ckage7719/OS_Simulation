const modules = [
  "Scheduler",
  "Memory",
  "File System",
  "Devices",
  "Security",
  "Monitor",
  "Terminal"
];

export function Sidebar() {
  return (
    <aside className="panel p-4">
      <p className="panel-heading mb-4">Modules</p>
      <ul className="space-y-3">
        {modules.map((module, index) => (
          <li key={module}>
            <button
              type="button"
              className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                index === 0
                  ? "border-ink/40 bg-white"
                  : "border-ink/10 bg-white/70 hover:border-ink/30"
              }`}
            >
              {module}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
