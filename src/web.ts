import express from 'express';
import { logger } from './utils/logger';

export function startWebServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.get('/', (req, res) => {
    res.status(200).send('✅ Pranya Support Bot is alive and running!');
  });

  app.listen(port, () => {
    logger.info({ port }, 'Keep-alive web server started for UptimeRobot');
  });
}