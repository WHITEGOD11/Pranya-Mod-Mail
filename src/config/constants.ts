export const COLORS = {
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
} as const;