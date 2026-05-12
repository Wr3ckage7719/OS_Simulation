import { TopBar } from "./components/TopBar";
import { Sidebar } from "./components/Sidebar";
import { Workspace } from "./components/Workspace";
import { RightPanel } from "./components/RightPanel";
import { BottomConsole } from "./components/BottomConsole";
import { useSimulation } from "./hooks/useSimulation";

export default function App() {
  const { events, status, time, actions } = useSimulation();

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <TopBar status={status} time={time} onStart={actions.start} onStop={actions.stop} onStep={actions.step} />

        <div className="grid gap-6 lg:grid-cols-[240px_1fr_320px]">
          <Sidebar />
          <Workspace events={events} />
          <RightPanel status={status} events={events} />
        </div>

        <BottomConsole events={events} />
      </div>
    </div>
  );
}
