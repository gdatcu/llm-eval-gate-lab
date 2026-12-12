import { describe, expect, it } from 'vitest';
import { findFlakyCases } from '../../src/eval/flaky';
import { loadGolden, loadKb } from '../../src/data';
import { FakeLlm } from '../../src/llm/fakeLlm';

describe('findFlakyCases (optional stretch)', () => {
  it('flags cases whose verdict changes between runs', async () => {
    const results = await findFlakyCases(loadGolden(), loadKb(), new FakeLlm('v3-flaky'), 3);
    expect(results).toHaveLength(10);
    expect(results.filter((r) => r.flaky).map((r) => r.caseId)).toEqual(['refund-window', 'support-hours']);
    expect(results.find((r) => r.caseId === 'refund-window')?.passRate).toBeCloseTo(2 / 3);
    expect(results.find((r) => r.caseId === 'premium-price')?.passRate).toBe(1);
  });
});
