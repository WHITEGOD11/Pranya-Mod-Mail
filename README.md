# Pranya Support Bot

Production-ready DM-based support system for the Pranya Discord server.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and fill in your Discord Token, Database URL, and Discord IDs.*

3. Setup Database:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. Run the bot:
   ```bash
   npm run dev
   ```

## Discord Bot Configuration
- Enable **MESSAGE CONTENT INTENT** and **SERVER MEMBERS INTENT** in the Discord Developer Portal.
- Invite the bot with `bot` and `applications.commands` scopes.
- Required Permissions: Manage Channels, View Channels, Send Messages, Embed Links, Attach Files, Read Message History, Manage Messages.
