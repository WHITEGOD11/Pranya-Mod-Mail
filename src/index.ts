import { startBot } from './bot/client';
import { startWebServer } from './web'; // <-- MUST BE HERE
import { logger } from './utils/logger';

async function main() {
  logger.info('Starting Pranya Support Bot...');
  
  // Start the invisible web server FIRST
  startWebServer(); 

  await import('./database/prisma');

  // Load events
  await import('./bot/events/messageCreate');
  await import('./bot/events/guildMemberAdd');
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