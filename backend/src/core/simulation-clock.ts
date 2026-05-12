export class SimulationClock {
  private time = 0;

  constructor(private readonly tickMs: number) {}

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
}
