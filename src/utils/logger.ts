import pino from 'pino';

export const logger = pino({
  transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  level: process.env.LOG_LEVEL || 'info',
  redact: ['DISCORD_TOKEN', 'DATABASE_URL', '*.token', '*.password'],
});