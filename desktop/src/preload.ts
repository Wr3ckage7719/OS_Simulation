import { contextBridge, ipcRenderer } from "electron";
import type { SimulationEvent, WorkloadDefinition } from "@nexusos/shared";

contextBridge.exposeInMainWorld("nexusos", {
  start: () => ipcRenderer.invoke("simulation:start"),
  stop: () => ipcRenderer.invoke("simulation:stop"),
  step: () => ipcRenderer.invoke("simulation:step"),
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
