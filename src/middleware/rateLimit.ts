const dmRateLimits = new Map<string, number>();
const ticketCooldowns = new Map<string, number>();

export class RateLimiter {
  private static DM_LIMIT = 5;
  private static DM_WINDOW = 10000; // 10 seconds
  private static TICKET_COOLDOWN = 60000; // 1 minute

  static checkDMRateLimit(userId: string): boolean {
    const now = Date.now();
    const userLimits = dmRateLimits.get(userId) || 0;

    if (userLimits >= this.DM_LIMIT) {
      return false;
    }

    dmRateLimits.set(userId, userLimits + 1);
    setTimeout(() => {
      const current = dmRateLimits.get(userId) || 0;
      if (current <= 1) dmRateLimits.delete(userId);
      else dmRateLimits.set(userId, current - 1);
    }, this.DM_WINDOW);

    return true;
  }

  static checkTicketCreationCooldown(userId: string): boolean {
    const lastCreated = ticketCooldowns.get(userId);
    if (lastCreated && Date.now() - lastCreated < this.TICKET_COOLDOWN) {
      return false;
    }
    return true;
  }

  static setTicketCreationCooldown(userId: string) {
    ticketCooldowns.set(userId, Date.now());
  }
}