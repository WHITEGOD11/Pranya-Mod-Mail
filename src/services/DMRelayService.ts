import { ChannelType, EmbedBuilder, Message, TextChannel, User } from 'discord.js';
import { prisma } from '../database/prisma';
import { TicketService } from './TicketService';
import { COLORS, EMOJIS, TICKET_STATES } from '../config/constants';
import { logger } from '../utils/logger';
import { AnalysisService } from './AnalysisService';

export class DMRelayService {
  static async relayUserMessageToTicket(user: User, message: Message) {
    const ticket = await TicketService.getOpenTicketByUser(user.id);
    if (!ticket) return false;

    const channel = message.client.channels.cache.get(ticket.discordChannelId) as TextChannel;
    if (!channel || channel.type !== ChannelType.GuildText) return false;

    const embed = new EmbedBuilder()
      .setColor(COLORS.INFO)
      .setAuthor({ name: user.tag, iconURL: user.displayAvatarURL() })
      .setTitle(`${EMOJIS.USER} User Message`)
      .addFields(
        { name: 'User', value: `<@${user.id}> (${user.id})`, inline: true },
        { name: 'Category', value: ticket.categoryId, inline: true },
        { name: 'Message', value: message.content || '*No text content*' }
      )
      .setTimestamp();

    const files = [];
    if (message.attachments.size > 0) {
      for (const [_, att] of message.attachments) {
        files.push({ attachment: att.url, name: att.name });
      }
    }

    const sentMsg = await channel.send({ embeds: [embed], files });

    await prisma.ticketMessage.create({
      data: {
        ticketId: ticket.id,
        authorId: user.id,
        isStaff: false,
        content: message.content,
        discordMsgId: sentMsg.id
      }
    });

    if (message.attachments.size > 0) {
      for (const [_, att] of message.attachments) {
        await prisma.ticketAttachment.create({
          data: {
            ticketId: ticket.id,
            messageId: sentMsg.id,
            url: att.url,
            name: att.name,
            size: att.size,
            contentType: att.contentType
          }
        });
      }
    }

    if (message.content) {
      await AnalysisService.analyzeMessage(ticket.id, message.content, user.id, false);
    }

    if (ticket.status === TICKET_STATES.WAITING_FOR_USER) {
      await TicketService.updateStatus(ticket.id, TICKET_STATES.WAITING_FOR_STAFF);
    }

    return true;
  }

  static async relayStaffMessageToUser(staffMember: User, message: Message, ticket: any) {
    try {
      const user = await message.client.users.fetch(ticket.user.discordId);
      
      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('Pranya Support')
        .setDescription(message.content || '*No text content*')
        .setFooter({ text: `Ticket #${String(ticket.ticketNumber).padStart(6, '0')} | Reply by ${staffMember.tag}` })
        .setTimestamp();

      const files = [];
      if (message.attachments.size > 0) {
        for (const [_, att] of message.attachments) {
          files.push({ attachment: att.url, name: att.name });
        }
      }

      await user.send({ embeds: [embed], files });

      await prisma.ticketMessage.create({
        data: {
          ticketId: ticket.id,
          authorId: staffMember.id,
          isStaff: true,
          content: message.content,
          discordMsgId: message.id
        }
      });

      if (ticket.status === TICKET_STATES.WAITING_FOR_STAFF) {
        await TicketService.updateStatus(ticket.id, TICKET_STATES.WAITING_FOR_USER);
      }

      return true;
    } catch (err) {
      logger.error({ err, userId: ticket.user.discordId }, 'Failed to DM user');
      await message.reply('⚠️ Failed to send message to user. They may have DMs disabled.');
      return false;
    }
  }
}