import { Message, ChannelType, EmbedBuilder, StringSelectMenuBuilder, ActionRowBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { client } from '../client';
import { TicketService } from '../../services/TicketService';
import { DMRelayService } from '../../services/DMRelayService';
import { PermissionService } from '../../services/PermissionService';
import { COLORS, CATEGORIES, EMOJIS } from '../../config/constants';
import { prisma } from '../../database/prisma';
import { RateLimiter } from '../../middleware/rateLimit';

client.on('messageCreate', async (message: Message) => {
  if (message.author.bot) return;

  if (message.channel.type === ChannelType.DM) {
    if (!RateLimiter.checkDMRateLimit(message.author.id)) {
      await message.reply('You are sending messages too quickly. Please wait a moment.');
      return;
    }

    const openTicket = await TicketService.getOpenTicketByUser(message.author.id);
    
    if (openTicket) {
      const success = await DMRelayService.relayUserMessageToTicket(message.author, message);
      if (success) {
        await message.react('✅');
      } else {
        await message.react('❌');
      }
    } else {
      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('Pranya Support')
        .setDescription('Welcome to Pranya Support.\n\nPlease select the category that best describes your issue. A private support ticket will be created for our staff team.')
        .setFooter({ text: 'Pranya Support System' })
        .setTimestamp();

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('support_category_select')
        .setPlaceholder('Select a support category...')
        .addOptions(CATEGORIES.map(cat => 
          new StringSelectMenuOptionBuilder()
            .setLabel(cat.label)
            .setValue(cat.value)
            .setEmoji(cat.emoji)
        ));

      const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
      await message.reply({ embeds: [embed], components: [row] });
    }
    return;
  }

  if (message.channel.type === ChannelType.GuildText) {
    const ticket = await TicketService.getTicketByChannel(message.channel.id);
    if (!ticket) return;

    const member = message.member;
    if (!member || !PermissionService.isSupport(member)) {
      await message.reply('You do not have permission to speak in this ticket.');
      await message.delete().catch(() => {});
      return;
    }

    if (message.content.startsWith('!note ')) {
      const noteContent = message.content.substring(6).trim();
      if (!noteContent) return;

      await prisma.internalNote.create({
        data: {
          ticketId: ticket.id,
          authorId: member.id,
          content: noteContent
        }
      });

      const noteEmbed = new EmbedBuilder()
        .setColor(COLORS.WARNING)
        .setTitle(`${EMOJIS.PIN} INTERNAL NOTE`)
        .setDescription(noteContent)
        .setFooter({ text: `Added by ${member.user.tag}` })
        .setTimestamp();

      await message.reply({ embeds: [noteEmbed] });
      await message.delete().catch(() => {});
      return;
    }

    await DMRelayService.relayStaffMessageToUser(member.user, message, ticket);
  }
});