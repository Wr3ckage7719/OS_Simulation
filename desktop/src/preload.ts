import { contextBridge, ipcRenderer } from "electron";
import type {
  SchedulerType,
  SimulationConfig,
  SimulationEvent,
  SimulationMetrics,
  WorkloadDefinition
} from "@nexusos/shared";

contextBridge.exposeInMainWorld("nexusos", {
  start: () => ipcRenderer.invoke("simulation:start"),
  stop: () => ipcRenderer.invoke("simulation:stop"),
  step: () => ipcRenderer.invoke("simulation:step"),
  reset: () => ipcRenderer.invoke("simulation:reset"),
  getConfig: () => ipcRenderer.invoke("simulation:get-config") as Promise<SimulationConfig>,
  setConfig: (config: Partial<SimulationConfig>) =>
    ipcRenderer.invoke("simulation:set-config", config) as Promise<SimulationConfig>,
  getScheduler: () => ipcRenderer.invoke("simulation:get-scheduler") as Promise<SchedulerType>,
  setScheduler: (type: SchedulerType) =>
    ipcRenderer.invoke("simulation:set-scheduler", type) as Promise<SchedulerType>,
  getMetrics: () => ipcRenderer.invoke("simulation:get-metrics") as Promise<SimulationMetrics>,
  loadWorkload: (processes: WorkloadDefinition[]) =>
    ipcRenderer.invoke("simulation:load-workload", processes),
  onEvent: (handler: (event: SimulationEvent) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: SimulationEvent) => {
      handler(payload);
    };

    ipcRenderer.on("simulation:event", listener);

    return () => {
      ipcRenderer.removeListener("simulation:event", listener);
    };
  }
});
