import { GuildMember } from 'discord.js';
import { client } from '../client';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

client.on('guildMemberAdd', async (member: GuildMember) => {
  // Ignore bots joining the server
  if (member.user.bot) return;

  try {
    // Fetch the configured member role
    const role = member.guild.roles.cache.get(env.MEMBER_ROLE_ID);
    
    if (!role) {
      logger.error({ roleId: env.MEMBER_ROLE_ID }, 'Member role not found in guild. Check MEMBER_ROLE_ID in .env');
      return;
    }

    // Check if the bot's role is high enough to assign this role
    if (member.guild.members.me && member.guild.members.me.roles.highest.position <= role.position) {
      logger.error('Bot role hierarchy is too low to assign the Member role. Move the bot role higher in Server Settings.');
      return;
    }

    // Assign the role
    await member.roles.add(role);
    logger.info({ userId: member.id, username: member.user.username, roleId: role.id }, 'Auto-assigned member role to new user');

  } catch (err) {
    logger.error({ err, userId: member.id }, 'Failed to auto-assign member role');
  }
});