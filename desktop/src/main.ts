import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { SimulationEngine, createDefaultConfig } from "@nexusos/backend";
import type { SchedulerType, SimulationConfig, WorkloadDefinition } from "@nexusos/shared";

const isDev = !app.isPackaged;
const devServerUrl = process.env.NEXUSOS_DEV_SERVER_URL ?? "http://localhost:5173";

let mainWindow: BrowserWindow | null = null;

const engine = new SimulationEngine(createDefaultConfig(), "round-robin");

engine.onEvent((event) => {
  if (mainWindow) {
    mainWindow.webContents.send("simulation:event", event);
  }
});

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: "#f8fafc",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true
    }
  });

  if (isDev) {
    mainWindow.loadURL(devServerUrl);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    const indexPath = path.join(process.resourcesPath, "dist", "index.html");
    mainWindow.loadFile(indexPath);
  }
};

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.handle("simulation:start", () => engine.start());
ipcMain.handle("simulation:stop", () => engine.stop());
ipcMain.handle("simulation:step", () => engine.step());
ipcMain.handle("simulation:reset", () => engine.reset());
ipcMain.handle("simulation:get-config", () => engine.getConfig());
ipcMain.handle("simulation:set-config", (_event, config: Partial<SimulationConfig>) => {
  engine.setConfig(config);
  return engine.getConfig();
});
ipcMain.handle("simulation:get-scheduler", () => engine.getSchedulerType());
ipcMain.handle("simulation:set-scheduler", (_event, type: SchedulerType) => {
  engine.setScheduler(type);
  return engine.getSchedulerType();
});
ipcMain.handle("simulation:get-metrics", () => engine.getMetrics());
ipcMain.handle("simulation:load-workload", (_event, workload: WorkloadDefinition[]) => {
  engine.loadWorkload(workload);
});
