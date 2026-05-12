export class SecurityManager {
  checkPermission(role: string, action: string): boolean {
    if (role === "admin") {
      return true;
    }

    return action !== "elevated";
  }
}
