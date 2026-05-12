export class SimulationClock {
  private time = 0;
  private tickMs: number;

  constructor(tickMs: number) {
    this.tickMs = tickMs;
  }

  tick(): number {
    this.time += this.tickMs;
    return this.time;
  }

  now(): number {
    return this.time;
  }

  reset(): void {
    this.time = 0;
  }

  updateTickMs(tickMs: number): void {
    this.tickMs = Math.max(1, tickMs);
  }
}
