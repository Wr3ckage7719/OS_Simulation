import { useState } from "react";
import { TopBar } from "./components/TopBar";
import { Sidebar, type ModuleFilter } from "./components/Sidebar";
import { Workspace } from "./components/Workspace";
import { RightPanel } from "./components/RightPanel";
import { BottomConsole } from "./components/BottomConsole";
import { WelcomeBanner } from "./components/WelcomeBanner";
import { useSimulation } from "./hooks/useSimulation";

export default function App() {
  const { events, status, time, config, schedulerType, metrics, actions } = useSimulation();
  const [filter, setFilter] = useState<ModuleFilter>("all");

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <TopBar
          status={status}
          time={time}
          onStart={actions.start}
          onStop={actions.stop}
          onStep={actions.step}
          onReset={actions.reset}
        />

        <WelcomeBanner />

        <div className="grid gap-6 lg:grid-cols-[260px_1fr_340px]">
          <Sidebar active={filter} onChange={setFilter} />
          <Workspace events={events} />
          <RightPanel
            status={status}
            events={events}
            config={config}
            schedulerType={schedulerType}
            metrics={metrics}
            onSchedulerChange={actions.setScheduler}
            onConfigChange={actions.updateConfig}
          />
        </div>

        <BottomConsole
          events={events}
          filter={filter}
          onClearFilter={() => setFilter("all")}
        />
      </div>
    </div>
  );
}
