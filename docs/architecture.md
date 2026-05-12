# Architecture Overview

NexusOS Lab is split into four layers:

1. Renderer UI (frontend)
2. Electron main process (desktop)
3. Simulation engine (backend)
4. Shared contracts (shared)

## Event Flow
- The simulation engine emits typed events through a local event bus.
- The Electron main process forwards events to the renderer via IPC.
- The renderer visualizes events in real time.

## Determinism
- The simulation clock advances in fixed tick intervals.
- Algorithms consume queues deterministically.
- Event logs can be replayed by re-feeding the same workload and configuration.
