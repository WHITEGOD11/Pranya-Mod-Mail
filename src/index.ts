import { startBot } from './bot/client';
import { logger } from './utils/logger';

async function main() {
  logger.info('Starting Pranya Support Bot...');
  
  await import('./database/prisma');

  // Load events
  await import('./bot/events/messageCreate');
  await import('./bot/events/guildMemberAdd'); // <--- ADD THIS LINE
  await import('./bot/selectMenus/categorySelect');
  await import('./bot/buttons/ticketControls');

  // Start Discord Client
  await startBot();
}

main().catch((err) => {
  logger.fatal({ err }, 'Fatal error during startup');
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  logger.error({ err }, 'Unhandled Rejection');
});

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught Exception');
  process.exit(1);
});