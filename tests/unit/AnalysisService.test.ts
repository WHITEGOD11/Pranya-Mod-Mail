import { AnalysisService } from '../../src/services/AnalysisService';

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
});