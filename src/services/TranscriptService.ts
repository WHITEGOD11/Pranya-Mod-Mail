import { prisma } from '../database/prisma';
import { env } from '../config/env';
import { ChannelType, TextChannel, AttachmentBuilder } from 'discord.js';
import { client } from '../bot/client';
import { logger } from '../utils/logger';

export class TranscriptService {
  static async generateAndUpload(ticketId: string, generatedBy: string): Promise<string> {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        user: true,
        messages: { orderBy: { createdAt: 'asc' } },
        internalNotes: { orderBy: { createdAt: 'asc' } },
        analyses: true
      }
    });

    if (!ticket) throw new Error('Ticket not found');

    let transcriptText = `PRANYA SUPPORT TRANSCRIPT\n`;
    transcriptText += `========================================\n`;
    transcriptText += `Ticket ID: #${String(ticket.ticketNumber).padStart(6, '0')}\n`;
    transcriptText += `User: ${ticket.user.username} (${ticket.user.discordId})\n`;
    transcriptText += `Category: ${ticket.categoryId}\n`;
    transcriptText += `Created: ${ticket.createdAt.toISOString()}\n`;
    transcriptText += `Closed: ${ticket.closedAt?.toISOString() || 'N/A'}\n`;
    transcriptText += `========================================\n\n`;

    transcriptText += `--- MESSAGES ---\n`;
    for (const msg of ticket.messages) {
      const authorType = msg.isStaff ? 'STAFF' : 'USER';
      transcriptText += `[${msg.createdAt.toISOString()}] [${authorType}] ${msg.authorId}: ${msg.content}\n`;
    }

    transcriptText += `\n--- INTERNAL NOTES (STAFF ONLY) ---\n`;
    for (const note of ticket.internalNotes) {
      transcriptText += `[${note.createdAt.toISOString()}] ${note.authorId}: ${note.content}\n`;
    }

    if (ticket.analyses.length > 0) {
      transcriptText += `\n--- AUTOMATED ANALYSIS ---\n`;
      for (const analysis of ticket.analyses) {
        transcriptText += `[${analysis.createdAt.toISOString()}] ${analysis.category}: ${analysis.reason} (Severity: ${analysis.severity})\n`;
      }
    }

    const buffer = Buffer.from(transcriptText, 'utf-8');
    const attachment = new AttachmentBuilder(buffer, { name: `transcript-${ticket.ticketNumber}.txt` });

    const guild = await client.guilds.fetch(env.DISCORD_GUILD_ID);
    const logChannel = guild.channels.cache.get(env.TRANSCRIPT_CHANNEL_ID) as TextChannel;
    
    if (!logChannel || logChannel.type !== ChannelType.GuildText) {
      throw new Error('Transcript channel not found or invalid');
    }

    const sentMsg = await logChannel.send({ 
      content: `📋 Transcript for Ticket #${String(ticket.ticketNumber).padStart(6, '0')}`,
      files: [attachment] 
    });

    const fileUrl = sentMsg.attachments.first()?.url || 'N/A';

    await prisma.transcript.create({
      data: {
        ticketId: ticket.id,
        fileUrl,
        generatedBy
      }
    });

    return fileUrl;
  }
}