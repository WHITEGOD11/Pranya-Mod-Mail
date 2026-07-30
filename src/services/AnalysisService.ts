import { prisma } from '../database/prisma';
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
    
    const transactionalVerbs = /\b(sell|buy|trade|exchange|purchase|selling|buying|flipping)\b/;
    const nyraKeywords = /\b(nyra|coins|currency)\b/;
    const moneyKeywords = /\b(rupees|rs|inr|usd|dollars|\$|₹|€|£|cash|money|real|paypal|upi|bank|crypto|btc)\b|\d+/;

    const hasVerb = transactionalVerbs.test(lowerContent);
    const hasNyra = nyraKeywords.test(lowerContent);
    const hasMoney = moneyKeywords.test(lowerContent);

    if (hasVerb && hasNyra && hasMoney) {
      if (/\b(earn|get|make|farm|grind)\b/.test(lowerContent) && !hasVerb) {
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
}