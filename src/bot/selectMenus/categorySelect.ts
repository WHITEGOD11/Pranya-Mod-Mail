import { StringSelectMenuInteraction, ChannelType, PermissionFlagsBits, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } from 'discord.js';
import { client } from '../client';
import { TicketService } from '../../services/TicketService';
import { env } from '../../config/env';
import { COLORS, EMOJIS, CATEGORIES } from '../../config/constants';
import { logger } from '../../utils/logger';
import { RateLimiter } from '../../middleware/rateLimit';

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isStringSelectMenu()) return;

  if (interaction.customId === 'support_category_select') {
    if (!interaction.inGuild() && interaction.channel?.type === ChannelType.DM) {
      await interaction.deferReply({ ephemeral: true });

      const userId = interaction.user.id;
      
      if (!RateLimiter.checkTicketCreationCooldown(userId)) {
        await interaction.editReply('Please wait before creating another ticket.');
        return;
      }

      const existingTicket = await TicketService.getOpenTicketByUser(userId);
      if (existingTicket) {
        await interaction.editReply('Your support ticket is already open. Your new message has been forwarded to our support team.');
        return;
      }

      const selectedCategory = interaction.values[0];
      const categoryData = CATEGORIES.find(c => c.value === selectedCategory);

      try {
        const guild = interaction.client.guilds.cache.get(env.DISCORD_GUILD_ID);
        if (!guild) throw new Error('Guild not found');

        const ticketNumber = await getNextTicketNumber();
        const channelName = `ticket-${String(ticketNumber).padStart(6, '0')}`;

        const channel = await guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: env.SUPPORT_CATEGORY_ID,
          permissionOverwrites: [
            { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles] },
            { id: env.SUPPORT_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles, PermissionFlagsBits.ManageMessages] },
            { id: env.ADMIN_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles, PermissionFlagsBits.ManageMessages] }
          ]
        });

        const ticket = await TicketService.createTicket(userId, interaction.user.username, selectedCategory, channel.id);

        const ticketEmbed = new EmbedBuilder()
          .setColor(COLORS.PRIMARY)
          .setTitle(`${EMOJIS.TICKET} New Pranya Support Ticket`)
          .addFields(
            { name: 'User', value: `<@${userId}> (${userId})`, inline: true },
            { name: 'Category', value: categoryData ? `${categoryData.emoji} ${categoryData.label}` : selectedCategory, inline: true },
            { name: 'Ticket ID', value: `#${String(ticket.ticketNumber).padStart(6, '0')}`, inline: true },
            { name: 'Created', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true },
            { name: 'Status', value: '🟢 Open', inline: true }
          )
          .setDescription('User communication is being handled through Discord DM.')
          .setFooter({ text: 'Pranya Support System' })
          .setTimestamp();

        const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder().setCustomId('ticket_close').setLabel('Close Ticket').setEmoji(EMOJIS.LOCK).setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('ticket_claim').setLabel('Claim Ticket').setEmoji(EMOJIS.USER).setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('ticket_notify').setLabel('Notify User').setEmoji(EMOJIS.NOTIFY).setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('ticket_escalate').setLabel('Escalate').setEmoji(EMOJIS.ESCALATE).setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Transcript').setEmoji(EMOJIS.TRANSCRIPT).setStyle(ButtonStyle.Secondary)
        );

        await channel.send({ embeds: [ticketEmbed], components: [buttons] });
        
        await interaction.editReply(`✅ Ticket created successfully! Our staff will assist you shortly in your DMs.`);
        
        RateLimiter.setTicketCreationCooldown(userId);

      } catch (err) {
        logger.error({ err }, 'Failed to create ticket');
        await interaction.editReply('❌ An error occurred while creating your ticket. Please try again later.');
      }
    }
  }
});

async function getNextTicketNumber(): Promise<number> {
  const { prisma } = await import('../../database/prisma');
  const last = await prisma.ticket.findFirst({ orderBy: { ticketNumber: 'desc' } });
  return (last?.ticketNumber || 0) + 1;
}