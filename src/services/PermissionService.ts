import { GuildMember } from 'discord.js';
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
}