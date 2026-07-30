import { ButtonInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { client } from '../client';
import { TicketService } from '../../services/TicketService';
import { PermissionService } from '../../services/PermissionService';
import { COLORS, EMOJIS, TICKET_STATES } from '../../config/constants';
import { TranscriptService } from '../../services/TranscriptService';
import { logger } from '../../utils/logger';

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;
  if (!interaction.inGuild()) return;

  const ticket = await TicketService.getTicketByChannel(interaction.channelId);
  if (!ticket) return;

  const member = interaction.member;
  if (!member || !PermissionService.isSupport(member as any)) {
    await interaction.reply({ content: 'You do not have permission to use these controls.', ephemeral: true });
    return;
  }

  const action = interaction.customId;

  switch (action) {
    case 'ticket_claim':
      await TicketService.updateStatus(ticket.id, TICKET_STATES.CLAIMED, interaction.user.id);
      await interaction.reply({ content: `✅ Ticket claimed by <@${interaction.user.id}>`, ephemeral: false });
      break;

    case 'ticket_close':
      await interaction.reply({ 
        content: 'Are you sure you want to close this ticket?', 
        ephemeral: true, 
        components: [
          new ActionRowBuilder<ButtonBuilder>().addComponents(
            new ButtonBuilder().setCustomId('confirm_close_yes').setLabel('Yes, Close').setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId('confirm_close_no').setLabel('Cancel').setStyle(ButtonStyle.Secondary)
          )
        ]
      });
      break;

    case 'confirm_close_yes':
      await interaction.deferUpdate();
      await TicketService.updateStatus(ticket.id, TICKET_STATES.CLOSED);
      
      const transcriptUrl = await TranscriptService.generateAndUpload(ticket.id, interaction.user.id);
      
      try {
        const user = await interaction.client.users.fetch(ticket.user.discordId);
        const closeEmbed = new EmbedBuilder()
          .setColor(COLORS.SUCCESS)
          .setTitle('Pranya Support')
          .setDescription('Your Pranya Support ticket has been closed.\n\nIf you need further assistance, please DM Pranya Support again.')
          .setTimestamp();
        await user.send({ embeds: [closeEmbed] });
      } catch (err) {
        logger.warn({ err, userId: ticket.user.discordId }, 'Could not DM user about closure');
      }

      const channel = interaction.channel as any;
      if (channel) {
        await channel.permissionOverwrites.edit(interaction.guild!.roles.everyone, { ViewChannel: false });
        await channel.setName(`closed-${channel.name}`);
      }
      
      await interaction.editReply({ content: '✅ Ticket closed and archived.', components: [] });
      break;

    case 'confirm_close_no':
      await interaction.update({ content: 'Closure cancelled.', components: [] });
      break;

    case 'ticket_escalate':
      if (!PermissionService.isModerator(member as any)) {
        await interaction.reply({ content: 'Only Moderators and Admins can escalate tickets.', ephemeral: true });
        return;
      }
      await TicketService.updateStatus(ticket.id, TICKET_STATES.ESCALATED);
      await interaction.reply({ content: `🚨 Ticket escalated to Moderators.`, ephemeral: false });
      break;

    case 'ticket_transcript':
      await interaction.deferReply({ ephemeral: true });
      const url = await TranscriptService.generateAndUpload(ticket.id, interaction.user.id);
      await interaction.editReply({ content: `📋 Transcript generated: ${url}` });
      break;
      
    case 'ticket_notify':
      try {
        const user = await interaction.client.users.fetch(ticket.user.discordId);
        await user.send('🔔 You have been notified by the support team. Please check your tickets.');
        await interaction.reply({ content: '✅ User notified.', ephemeral: true });
      } catch {
        await interaction.reply({ content: '❌ Failed to notify user (DMs might be closed).', ephemeral: true });
      }
      break;
  }
});