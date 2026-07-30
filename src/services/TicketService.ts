import { prisma } from '../database/prisma';
import { TICKET_STATES } from '../config/constants';

export class TicketService {
  static async getOpenTicketByUser(discordId: string) {
    const user = await prisma.user.findUnique({ where: { discordId } });
    if (!user) return null;

    return prisma.ticket.findFirst({
      where: {
        userId: user.id,
        status: { notIn: [TICKET_STATES.CLOSED, TICKET_STATES.ARCHIVED] }
      },
      include: { user: true }
    });
  }

  static async getTicketByChannel(channelId: string) {
    return prisma.ticket.findUnique({
      where: { discordChannelId: channelId },
      include: { user: true, internalNotes: true }
    });
  }

  static async createTicket(discordId: string, username: string, categoryId: string, channelId: string) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { discordId },
        update: { username },
        create: { discordId, username }
      });

      const lastTicket = await tx.ticket.findFirst({ orderBy: { ticketNumber: 'desc' } });
      const nextNumber = (lastTicket?.ticketNumber || 0) + 1;

      return tx.ticket.create({
        data: {
          ticketNumber: nextNumber,
          discordChannelId: channelId,
          categoryId,
          status: TICKET_STATES.OPEN,
          userId: user.id,
        }
      });
    });
  }

  static async updateStatus(ticketId: string, status: string, claimedById?: string) {
    return prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status,
        claimedById: claimedById || undefined,
        claimedAt: claimedById ? new Date() : undefined,
        closedAt: status === TICKET_STATES.CLOSED ? new Date() : undefined,
      }
    });
  }
}