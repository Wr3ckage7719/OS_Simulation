import type { EventBus } from "../core/event-bus";

export class SecurityManager {
  constructor(private readonly eventBus: EventBus) {}

  checkPermission(role: string, action: string): boolean {
    if (role === "admin") {
      return true;
    }

    return action !== "elevated";
  }

  recordAudit(actor: string, action: string, time: number): void {
    this.eventBus.emit({
      type: "SECURITY_AUDIT",
      time,
      payload: { actor, action }
    });
  }
}
