import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  DISCORD_TOKEN: z.string().min(1),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_GUILD_ID: z.string().min(1),
  DATABASE_URL: z.string().url(),
  SUPPORT_CATEGORY_ID: z.string().min(1),
  SUPPORT_ROLE_ID: z.string().min(1),
  MODERATOR_ROLE_ID: z.string().min(1),
  ADMIN_ROLE_ID: z.string().min(1),
  LOG_CHANNEL_ID: z.string().min(1),
  TRANSCRIPT_CHANNEL_ID: z.string().min(1),
  MEMBER_ROLE_ID: z.string().min(1), // <--- ADD THIS LINE
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export const env = envSchema.parse(process.env);