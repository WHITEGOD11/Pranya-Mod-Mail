import { Client, GatewayIntentBits, Partials, ActivityType } from 'discord.js';
// Fixed the paths to go up one directory (../)
import { env } from '../config/env'; 
import { logger } from '../utils/logger';

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageTyping,
    GatewayIntentBits.GuildMembers, // Required for member count and auto-role
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.once('ready', async () => {
  logger.info({ tag: client.user?.tag }, 'Pranya Support Bot is online!');

  // Fetch the guild to get the accurate member count
  const guild = client.guilds.cache.get(env.DISCORD_GUILD_ID);
  const memberCount = guild ? guild.memberCount : 0;

  // Set the bot's status to Streaming with the member count
  client.user.setActivity(`Pranya Support | ${memberCount} Members`, {
    type: ActivityType.Streaming,
    url: 'https://twitch.tv/pranya', // Discord requires a Twitch URL for the "LIVE" streaming badge
  });

  logger.info({ memberCount }, 'Bot status updated');
});

client.on('error', (err) => logger.error({ err }, 'Client error'));
client.on('warn', (msg) => logger.warn(msg));

export async function startBot() {
  try {
    await client.login(env.DISCORD_TOKEN);
  } catch (err) {
    logger.fatal({ err }, 'Failed to login to Discord');
    process.exit(1);
  }
}