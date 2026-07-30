const fs = require('fs');
const path = require('path');

console.log('🚀 Generating Pranya Support Bot project files...\n');

const files = [
  {
    path: 'package.json',
    content: `{
  "name": "pranya-support-bot",
  "version": "1.0.0",
  "description": "Production-ready DM-based support system for Pranya Discord server.",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "test": "jest"
  },
  "dependencies": {
    "@prisma/client": "^5.14.0",
    "discord.js": "^14.15.2",
    "dotenv": "^16.4.5",
    "pino": "^9.1.0",
    "pino-pretty": "^11.1.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^20.12.12",
    "prisma": "^5.14.0",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.4.5",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.4",
    "@types/jest": "^29.5.12"
  },
  "engines": {
    "node": ">=22.0.0"
  }
}`
  },
  {
    path: 'tsconfig.json',
    content: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "node",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}`
  },
  {
    path: '.env.example',
    content: `DISCORD_TOKEN=your_discord_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here

DATABASE_URL="postgresql://user:password@localhost:5432/pranya_support?schema=public"

SUPPORT_CATEGORY_ID=123456789012345678
SUPPORT_ROLE_ID=123456789012345678
MODERATOR_ROLE_ID=123456789012345678
ADMIN_ROLE_ID=123456789012345678

LOG_CHANNEL_ID=123456789012345678
TRANSCRIPT_CHANNEL_ID=123456789012345678

NODE_ENV=development`
  },
  {
    path: '.gitignore',
    content: `node_modules/
dist/
.env
*.log
.DS_Store`
  },
  {
    path: 'prisma/schema.prisma',
    content: `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  discordId     String   @unique
  username      String
  discriminator String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  tickets       Ticket[]
  reportsMade   Report[] @relation("ReportMaker")
  reportsAgainst Report[] @relation("ReportedUser")
}

model Ticket {
  id            String   @id @default(cuid())
  ticketNumber  Int      @unique
  discordChannelId String @unique
  categoryId    String
  status        String   @default("OPEN")
  
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  
  claimedById   String?
  claimedAt     DateTime?
  
  createdAt     DateTime @default(now())
  closedAt      DateTime?
  
  messages      TicketMessage[]
  attachments   TicketAttachment[]
  staffActions  StaffAction[]
  internalNotes InternalNote[]
  analyses      TicketAnalysis[]
  transcripts   Transcript[]

  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model TicketMessage {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  authorId    String
  isStaff     Boolean  @default(false)
  content     String
  discordMsgId String?
  
  createdAt   DateTime @default(now())

  @@index([ticketId])
}

model TicketAttachment {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  messageId   String
  url         String
  name        String
  size        Int
  contentType String?
  isEvidence  Boolean  @default(false)
  
  createdAt   DateTime @default(now())
}

model InternalNote {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  authorId    String
  content     String
  
  createdAt   DateTime @default(now())
}

model Report {
  id            String   @id @default(cuid())
  ticketId      String?  @unique
  ticket        Ticket?  @relation(fields: [ticketId], references: [id])
  
  reporterId    String
  reporter      User     @relation("ReportMaker", fields: [reporterId], references: [id])
  
  reportedUserId String
  reportedUser  User     @relation("ReportedUser", fields: [reportedUserId], references: [id])
  
  reason        String
  description   String
  status        String   @default("PENDING")
  
  createdAt     DateTime @default(now())
  
  evidence      ReportEvidence[]
  
  @@index([reportedUserId])
}

model ReportEvidence {
  id          String   @id @default(cuid())
  reportId    String
  report      Report   @relation(fields: [reportId], references: [id], onDelete: Cascade)
  
  url         String
  name        String
  
  createdAt   DateTime @default(now())
}

model StaffAction {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  staffId     String
  actionType  String
  details     String?
  
  createdAt   DateTime @default(now())
}

model TicketAnalysis {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  category    String
  detection   String
  severity    String
  evidence    String
  reason      String
  recommendedAction String
  
  createdAt   DateTime @default(now())
}

model Transcript {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  
  fileUrl     String
  generatedBy String
  
  createdAt   DateTime @default(now())
}`
  },
  {
    path: 'src/config/env.ts',
    content: `import { z } from 'zod';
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
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export const env = envSchema.parse(process.env);`
  },
  {
    path: 'src/config/constants.ts',
    content: `export const COLORS = {
  PRIMARY: 0x5865F2,
  SUCCESS: 0x57F287,
  WARNING: 0xFEE75C,
  ERROR: 0xED4245,
  INFO: 0x5865F2,
  NYRA_FLAG: 0xFF0000,
};

export const EMOJIS = {
  TICKET: '🎫',
  LOCK: '🔒',
  USER: '👤',
  NOTIFY: '🔔',
  PIN: '📌',
  ESCALATE: '🚨',
  TRANSCRIPT: '📋',
};

export const CATEGORIES = [
  { label: 'General Support', value: 'general', emoji: '🛠️' },
  { label: 'Economy / Nyra', value: 'economy', emoji: '💰' },
  { label: 'Report a User', value: 'report', emoji: '🚨' },
  { label: 'Moderation Appeal', value: 'appeal', emoji: '🛡️' },
  { label: 'Bug Report', value: 'bug', emoji: '🐛' },
  { label: 'Account / Security', value: 'security', emoji: '🔐' },
  { label: 'Rules / Information', value: 'rules', emoji: '📜' },
  { label: 'Other', value: 'other', emoji: '❓' },
];

export const TICKET_STATES = {
  OPEN: 'OPEN',
  CLAIMED: 'CLAIMED',
  WAITING_FOR_USER: 'WAITING_FOR_USER',
  WAITING_FOR_STAFF: 'WAITING_FOR_STAFF',
  ESCALATED: 'ESCALATED',
  CLOSED: 'CLOSED',
  ARCHIVED: 'ARCHIVED',
} as const;`
  },
  {
    path: 'src/database/prisma.ts',
    content: `import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

prisma.$connect().catch((err) => {
  logger.fatal({ err }, 'Failed to connect to database');
  process.exit(1);
});`
  },
  {
    path: 'src/utils/logger.ts',
    content: `import pino from 'pino';

export const logger = pino({
  transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  level: process.env.LOG_LEVEL || 'info',
  redact: ['DISCORD_TOKEN', 'DATABASE_URL', '*.token', '*.password'],
});`
  },
  {
    path: 'src/bot/client.ts',
    content: `import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageTyping,
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.once('ready', async () => {
  logger.info({ tag: client.user?.tag }, 'Pranya Support Bot is online!');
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
}`
  },
  {
    path: 'src/services/PermissionService.ts',
    content: `import { GuildMember } from 'discord.js';
import { env } from '../config/env';

export enum StaffRole {
  SUPPORT = 'SUPPORT',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
}

export class PermissionService {
  static isSupport(member: GuildMember): boolean {
    return member.roles.cache.has(env.SUPPORT_ROLE_ID) || 
           member.roles.cache.has(env.MODERATOR_ROLE_ID) || 
           member.roles.cache.has(env.ADMIN_ROLE_ID);
  }

  static isModerator(member: GuildMember): boolean {
    return member.roles.cache.has(env.MODERATOR_ROLE_ID) || 
           member.roles.cache.has(env.ADMIN_ROLE_ID);
  }

  static isAdmin(member: GuildMember): boolean {
    return member.roles.cache.has(env.ADMIN_ROLE_ID);
  }

  static getHighestRole(member: GuildMember): StaffRole {
    if (this.isAdmin(member)) return StaffRole.ADMIN;
    if (this.isModerator(member)) return StaffRole.MODERATOR;
    if (this.isSupport(member)) return StaffRole.SUPPORT;
    throw new Error('User is not staff');
  }
}`
  },
  {
    path: 'src/services/TicketService.ts',
    content: `import { prisma } from '../database/prisma';
import { TICKET_STATES } from '../config/constants';

export class TicketService {
  static async getOpenTicketByUser(discordId: string) {
    const user = await prisma.user.findUnique({ where: { discordId } });
    if (!user) return null;

    return prisma.ticket.findFirst({
      where: {
        userId: user.id,
        status: { notIn: [TICKET_STATES.CLOSED, TICKET_STATES.ARCHIVED] }
      },
      include: { user: true }
    });
  }

  static async getTicketByChannel(channelId: string) {
    return prisma.ticket.findUnique({
      where: { discordChannelId: channelId },
      include: { user: true, internalNotes: true }
    });
  }

  static async createTicket(discordId: string, username: string, categoryId: string, channelId: string) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { discordId },
        update: { username },
        create: { discordId, username }
      });

      const lastTicket = await tx.ticket.findFirst({ orderBy: { ticketNumber: 'desc' } });
      const nextNumber = (lastTicket?.ticketNumber || 0) + 1;

      return tx.ticket.create({
        data: {
          ticketNumber: nextNumber,
          discordChannelId: channelId,
          categoryId,
          status: TICKET_STATES.OPEN,
          userId: user.id,
        }
      });
    });
  }

  static async updateStatus(ticketId: string, status: string, claimedById?: string) {
    return prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status,
        claimedById: claimedById || undefined,
        claimedAt: claimedById ? new Date() : undefined,
        closedAt: status === TICKET_STATES.CLOSED ? new Date() : undefined,
      }
    });
  }
}`
  },
  {
    path: 'src/services/DMRelayService.ts',
    content: `import { ChannelType, EmbedBuilder, Message, TextChannel, User } from 'discord.js';
import { prisma } from '../database/prisma';
import { TicketService } from './TicketService';
import { COLORS, EMOJIS, TICKET_STATES } from '../config/constants';
import { logger } from '../utils/logger';
import { AnalysisService } from './AnalysisService';

export class DMRelayService {
  static async relayUserMessageToTicket(user: User, message: Message) {
    const ticket = await TicketService.getOpenTicketByUser(user.id);
    if (!ticket) return false;

    const channel = message.client.channels.cache.get(ticket.discordChannelId) as TextChannel;
    if (!channel || channel.type !== ChannelType.GuildText) return false;

    const embed = new EmbedBuilder()
      .setColor(COLORS.INFO)
      .setAuthor({ name: user.tag, iconURL: user.displayAvatarURL() })
      .setTitle(\`\${EMOJIS.USER} User Message\`)
      .addFields(
        { name: 'User', value: \`<@\${user.id}> (\${user.id})\`, inline: true },
        { name: 'Category', value: ticket.categoryId, inline: true },
        { name: 'Message', value: message.content || '*No text content*' }
      )
      .setTimestamp();

    const files = [];
    if (message.attachments.size > 0) {
      for (const [_, att] of message.attachments) {
        files.push({ attachment: att.url, name: att.name });
      }
    }

    const sentMsg = await channel.send({ embeds: [embed], files });

    await prisma.ticketMessage.create({
      data: {
        ticketId: ticket.id,
        authorId: user.id,
        isStaff: false,
        content: message.content,
        discordMsgId: sentMsg.id
      }
    });

    if (message.attachments.size > 0) {
      for (const [_, att] of message.attachments) {
        await prisma.ticketAttachment.create({
          data: {
            ticketId: ticket.id,
            messageId: sentMsg.id,
            url: att.url,
            name: att.name,
            size: att.size,
            contentType: att.contentType
          }
        });
      }
    }

    if (message.content) {
      await AnalysisService.analyzeMessage(ticket.id, message.content, user.id, false);
    }

    if (ticket.status === TICKET_STATES.WAITING_FOR_USER) {
      await TicketService.updateStatus(ticket.id, TICKET_STATES.WAITING_FOR_STAFF);
    }

    return true;
  }

  static async relayStaffMessageToUser(staffMember: User, message: Message, ticket: any) {
    try {
      const user = await message.client.users.fetch(ticket.user.discordId);
      
      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('Pranya Support')
        .setDescription(message.content || '*No text content*')
        .setFooter({ text: \`Ticket #\${String(ticket.ticketNumber).padStart(6, '0')} | Reply by \${staffMember.tag}\` })
        .setTimestamp();

      const files = [];
      if (message.attachments.size > 0) {
        for (const [_, att] of message.attachments) {
          files.push({ attachment: att.url, name: att.name });
        }
      }

      await user.send({ embeds: [embed], files });

      await prisma.ticketMessage.create({
        data: {
          ticketId: ticket.id,
          authorId: staffMember.id,
          isStaff: true,
          content: message.content,
          discordMsgId: message.id
        }
      });

      if (ticket.status === TICKET_STATES.WAITING_FOR_STAFF) {
        await TicketService.updateStatus(ticket.id, TICKET_STATES.WAITING_FOR_USER);
      }

      return true;
    } catch (err) {
      logger.error({ err, userId: ticket.user.discordId }, 'Failed to DM user');
      await message.reply('⚠️ Failed to send message to user. They may have DMs disabled.');
      return false;
    }
  }
}`
  },
  {
    path: 'src/bot/events/messageCreate.ts',
    content: `import { Message, ChannelType, EmbedBuilder, StringSelectMenuBuilder, ActionRowBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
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
        .setDescription('Welcome to Pranya Support.\\n\\nPlease select the category that best describes your issue. A private support ticket will be created for our staff team.')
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
        .setTitle(\`\${EMOJIS.PIN} INTERNAL NOTE\`)
        .setDescription(noteContent)
        .setFooter({ text: \`Added by \${member.user.tag}\` })
        .setTimestamp();

      await message.reply({ embeds: [noteEmbed] });
      await message.delete().catch(() => {});
      return;
    }

    await DMRelayService.relayStaffMessageToUser(member.user, message, ticket);
  }
});`
  },
  {
    path: 'src/services/AnalysisService.ts',
    content: `import { prisma } from '../database/prisma';
import { logger } from '../utils/logger';

interface AnalysisResult {
  category: string;
  detection: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  evidence: 'Available' | 'Missing';
  reason: string;
  recommendedAction: string;
}

export class AnalysisService {
  static async analyzeMessage(ticketId: string, content: string, authorId: string, isStaff: boolean) {
    if (isStaff) return;

    const result = this.detectNyraSafetyViolation(content);
    if (result) {
      await prisma.ticketAnalysis.create({
        data: {
          ticketId,
          ...result
        }
      });
      
      logger.warn({ ticketId, authorId, result }, 'Nyra Safety Violation Detected');
    }
  }

  private static detectNyraSafetyViolation(content: string): AnalysisResult | null {
    const lowerContent = content.toLowerCase();
    
    const transactionalVerbs = /\\b(sell|buy|trade|exchange|purchase|selling|buying|flipping)\\b/;
    const nyraKeywords = /\\b(nyra|coins|currency)\\b/;
    const moneyKeywords = /\\b(rupees|rs|inr|usd|dollars|\\$|₹|€|£|cash|money|real|paypal|upi|bank|crypto|btc)\\b|\\d+/;

    const hasVerb = transactionalVerbs.test(lowerContent);
    const hasNyra = nyraKeywords.test(lowerContent);
    const hasMoney = moneyKeywords.test(lowerContent);

    if (hasVerb && hasNyra && hasMoney) {
      if (/\\b(earn|get|make|farm|grind)\\b/.test(lowerContent) && !hasVerb) {
        return null;
      }

      return {
        category: 'Economy Safety',
        detection: 'Possible real-money transaction',
        severity: 'High',
        evidence: 'Available',
        reason: 'Message contains transactional language involving Nyra and real-world currency indicators.',
        recommendedAction: 'Staff Review Required'
      };
    }

    return null;
  }
}`
  },
  {
    path: 'src/bot/selectMenus/categorySelect.ts',
    content: `import { StringSelectMenuInteraction, ChannelType, PermissionFlagsBits, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } from 'discord.js';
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
        const channelName = \`ticket-\${String(ticketNumber).padStart(6, '0')}\`;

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
          .setTitle(\`\${EMOJIS.TICKET} New Pranya Support Ticket\`)
          .addFields(
            { name: 'User', value: \`<@\${userId}> (\${userId})\`, inline: true },
            { name: 'Category', value: categoryData ? \`\${categoryData.emoji} \${categoryData.label}\` : selectedCategory, inline: true },
            { name: 'Ticket ID', value: \`#\${String(ticket.ticketNumber).padStart(6, '0')}\`, inline: true },
            { name: 'Created', value: \`<t:\${Math.floor(Date.now() / 1000)}:R>\`, inline: true },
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
        
        await interaction.editReply(\`✅ Ticket created successfully! Our staff will assist you shortly in your DMs.\`);
        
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
}`
  },
  {
    path: 'src/bot/buttons/ticketControls.ts',
    content: `import { ButtonInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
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
      await interaction.reply({ content: \`✅ Ticket claimed by <@\${interaction.user.id}>\`, ephemeral: false });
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
          .setDescription('Your Pranya Support ticket has been closed.\\n\\nIf you need further assistance, please DM Pranya Support again.')
          .setTimestamp();
        await user.send({ embeds: [closeEmbed] });
      } catch (err) {
        logger.warn({ err, userId: ticket.user.discordId }, 'Could not DM user about closure');
      }

      const channel = interaction.channel as any;
      if (channel) {
        await channel.permissionOverwrites.edit(interaction.guild!.roles.everyone, { ViewChannel: false });
        await channel.setName(\`closed-\${channel.name}\`);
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
      await interaction.reply({ content: \`🚨 Ticket escalated to Moderators.\`, ephemeral: false });
      break;

    case 'ticket_transcript':
      await interaction.deferReply({ ephemeral: true });
      const url = await TranscriptService.generateAndUpload(ticket.id, interaction.user.id);
      await interaction.editReply({ content: \`📋 Transcript generated: \${url}\` });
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
});`
  },
  {
    path: 'src/services/TranscriptService.ts',
    content: `import { prisma } from '../database/prisma';
import { env } from '../config/env';
import { ChannelType, TextChannel, AttachmentBuilder } from 'discord.js';
import { client } from '../bot/client';
import { logger } from '../utils/logger';

export class TranscriptService {
  static async generateAndUpload(ticketId: string, generatedBy: string): Promise<string> {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        user: true,
        messages: { orderBy: { createdAt: 'asc' } },
        internalNotes: { orderBy: { createdAt: 'asc' } },
        analyses: true
      }
    });

    if (!ticket) throw new Error('Ticket not found');

    let transcriptText = \`PRANYA SUPPORT TRANSCRIPT\\n\`;
    transcriptText += \`========================================\\n\`;
    transcriptText += \`Ticket ID: #\${String(ticket.ticketNumber).padStart(6, '0')}\\n\`;
    transcriptText += \`User: \${ticket.user.username} (\${ticket.user.discordId})\\n\`;
    transcriptText += \`Category: \${ticket.categoryId}\\n\`;
    transcriptText += \`Created: \${ticket.createdAt.toISOString()}\\n\`;
    transcriptText += \`Closed: \${ticket.closedAt?.toISOString() || 'N/A'}\\n\`;
    transcriptText += \`========================================\\n\\n\`;

    transcriptText += \`--- MESSAGES ---\\n\`;
    for (const msg of ticket.messages) {
      const authorType = msg.isStaff ? 'STAFF' : 'USER';
      transcriptText += \`[\${msg.createdAt.toISOString()}] [\${authorType}] \${msg.authorId}: \${msg.content}\\n\`;
    }

    transcriptText += \`\\n--- INTERNAL NOTES (STAFF ONLY) ---\\n\`;
    for (const note of ticket.internalNotes) {
      transcriptText += \`[\${note.createdAt.toISOString()}] \${note.authorId}: \${note.content}\\n\`;
    }

    if (ticket.analyses.length > 0) {
      transcriptText += \`\\n--- AUTOMATED ANALYSIS ---\\n\`;
      for (const analysis of ticket.analyses) {
        transcriptText += \`[\${analysis.createdAt.toISOString()}] \${analysis.category}: \${analysis.reason} (Severity: \${analysis.severity})\\n\`;
      }
    }

    const buffer = Buffer.from(transcriptText, 'utf-8');
    const attachment = new AttachmentBuilder(buffer, { name: \`transcript-\${ticket.ticketNumber}.txt\` });

    const guild = await client.guilds.fetch(env.DISCORD_GUILD_ID);
    const logChannel = guild.channels.cache.get(env.TRANSCRIPT_CHANNEL_ID) as TextChannel;
    
    if (!logChannel || logChannel.type !== ChannelType.GuildText) {
      throw new Error('Transcript channel not found or invalid');
    }

    const sentMsg = await logChannel.send({ 
      content: \`📋 Transcript for Ticket #\${String(ticket.ticketNumber).padStart(6, '0')}\`,
      files: [attachment] 
    });

    const fileUrl = sentMsg.attachments.first()?.url || 'N/A';

    await prisma.transcript.create({
      data: {
        ticketId: ticket.id,
        fileUrl,
        generatedBy
      }
    });

    return fileUrl;
  }
}`
  },
  {
    path: 'src/middleware/rateLimit.ts',
    content: `const dmRateLimits = new Map<string, number>();
const ticketCooldowns = new Map<string, number>();

export class RateLimiter {
  private static DM_LIMIT = 5;
  private static DM_WINDOW = 10000; // 10 seconds
  private static TICKET_COOLDOWN = 60000; // 1 minute

  static checkDMRateLimit(userId: string): boolean {
    const now = Date.now();
    const userLimits = dmRateLimits.get(userId) || 0;

    if (userLimits >= this.DM_LIMIT) {
      return false;
    }

    dmRateLimits.set(userId, userLimits + 1);
    setTimeout(() => {
      const current = dmRateLimits.get(userId) || 0;
      if (current <= 1) dmRateLimits.delete(userId);
      else dmRateLimits.set(userId, current - 1);
    }, this.DM_WINDOW);

    return true;
  }

  static checkTicketCreationCooldown(userId: string): boolean {
    const lastCreated = ticketCooldowns.get(userId);
    if (lastCreated && Date.now() - lastCreated < this.TICKET_COOLDOWN) {
      return false;
    }
    return true;
  }

  static setTicketCreationCooldown(userId: string) {
    ticketCooldowns.set(userId, Date.now());
  }
}`
  },
  {
    path: 'src/index.ts',
    content: `import { startBot } from './bot/client';
import { logger } from './utils/logger';

async function main() {
  logger.info('Starting Pranya Support Bot...');
  
  await import('./database/prisma');

  await import('./bot/events/messageCreate');
  await import('./bot/selectMenus/categorySelect');
  await import('./bot/buttons/ticketControls');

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
});`
  },
  {
    path: 'tests/unit/AnalysisService.test.ts',
    content: `import { AnalysisService } from '../../src/services/AnalysisService';

jest.mock('../../src/database/prisma', () => ({
  prisma: {
    ticketAnalysis: { create: jest.fn() }
  }
}));

describe('AnalysisService', () => {
  it('should flag real-money Nyra transactions', async () => {
    const content = "I'll sell 50,000 Nyra for ₹100.";
    const result = (AnalysisService as any).detectNyraSafetyViolation(content);
    expect(result).not.toBeNull();
    expect(result.severity).toBe('High');
  });

  it('should NOT flag general Nyra questions', async () => {
    const content = "How do I earn Nyra?";
    const result = (AnalysisService as any).detectNyraSafetyViolation(content);
    expect(result).toBeNull();
  });
});`
  },
  {
    path: 'README.md',
    content: `# Pranya Support Bot

Production-ready DM-based support system for the Pranya Discord server.

## Setup Instructions

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Configure environment variables:
   \`\`\`bash
   cp .env.example .env
   \`\`\`
   *Edit \`.env\` and fill in your Discord Token, Database URL, and Discord IDs.*

3. Setup Database:
   \`\`\`bash
   npx prisma generate
   npx prisma migrate dev --name init
   \`\`\`

4. Run the bot:
   \`\`\`bash
   npm run dev
   \`\`\`

## Discord Bot Configuration
- Enable **MESSAGE CONTENT INTENT** and **SERVER MEMBERS INTENT** in the Discord Developer Portal.
- Invite the bot with \`bot\` and \`applications.commands\` scopes.
- Required Permissions: Manage Channels, View Channels, Send Messages, Embed Links, Attach Files, Read Message History, Manage Messages.
`
  }
];

function generateProject() {
  for (const file of files) {
    const filePath = path.join(process.cwd(), file.path);
    const dirPath = path.dirname(filePath);

    // Create directory recursively if it doesn't exist
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    // Write file content
    fs.writeFileSync(filePath, file.content, 'utf8');
    console.log(`✅ Created: ${file.path}`);
  }
  
  console.log('\n🎉 Project files generated successfully!');
  console.log('\n👉 Next steps:');
  console.log('   1. npm install');
  console.log('   2. cp .env.example .env (and fill in your values)');
  console.log('   3. npx prisma generate');
  console.log('   4. npx prisma migrate dev --name init');
  console.log('   5. npm run dev\n');
}

generateProject();