import { evaluateRule } from './rule-evaluator';

describe('evaluateRule', () => {
  it('matches nested numeric comparison', () => {
    expect(evaluateRule('metrics.cpu > 80', { metrics: { cpu: 91 } }).matched).toBe(true);
  });

  it('returns matched field', () => {
    const result = evaluateRule('status == "down"', { status: 'down' });
    expect(result).toEqual({ matched: true, matchedFields: ['status'], actual: 'down' });
  });
});
