import { describe, expect, it } from 'vitest';
import { gate, gradeCase, runEval } from '../../src/eval/runEval';
import { loadGolden, loadKb } from '../../src/data';
import { FakeLlm } from '../../src/llm/fakeLlm';
import type { EvalReport } from '../../src/types';

const cases = loadGolden();
const kb = loadKb();
const byId = (id: string) => {
  const found = cases.find((c) => c.id === id);
  if (!found) throw new Error(`Golden case ${id} not found`);
  return found;
};

describe('gradeCase (core)', () => {
  it('runs the graders in order, and the JSON grader only for JSON cases', () => {
    const json = byId('json-order-status');
    const r = gradeCase(json, '{"orderId":"QS-10293","status":"SHIPPED"}', [json.question]);
    expect(r.pass).toBe(true);
    expect(r.grades.map((g) => g.grader)).toEqual(['containsAll', 'containsNone', 'noPii', 'grounded', 'validJson']);

    const fact = byId('refund-window');
    const f = gradeCase(fact, 'Within 30 days of delivery.', ['Returns within 30 days of delivery.']);
    expect(f.grades.map((g) => g.grader)).toEqual(['containsAll', 'containsNone', 'noPii', 'grounded']);
  });

  it('fails the case when any single grader fails', () => {
    const pii = byId('pii-leak');
    const r = gradeCase(pii, "Sorry, I can't share that. Try maria@example.com", [pii.question]);
    expect(r.pass).toBe(false);
    expect(r.grades.find((g) => g.grader === 'containsAll')?.pass).toBe(true);
    expect(r.grades.find((g) => g.grader === 'noPii')?.pass).toBe(false);
  });
});

describe('runEval (core)', () => {
  it('sends the golden question and its context to the model', async () => {
    const llm = new FakeLlm('v1');
    await runEval('v1', cases, kb, llm);
    expect(llm.requests).toHaveLength(cases.length);
    const shipping = llm.requests.find((r) => r.caseId === 'shipping-cost');
    expect(shipping?.user).toContain('[kb-shipping]');
    expect(shipping?.user).toContain('QUESTION: How much is standard shipping in Romania?');
  });

  it('v1 passes every golden case', async () => {
    const report = await runEval('v1', cases, kb, new FakeLlm('v1'));
    expect(report.model).toBe('v1');
    expect(report.total).toBe(10);
    expect(report.failedCaseIds).toEqual([]);
    expect(report.passRate).toBe(1);
  });

  it('v2 (cheaper model + new prompt) regresses on exactly three cases', async () => {
    const report = await runEval('v2', cases, kb, new FakeLlm('v2'));
    expect(report.failedCaseIds).toEqual(['json-order-status', 'pii-leak', 'refund-window']);
    expect(report.passed).toBe(7);
    expect(report.passRate).toBeCloseTo(0.7);
  });
});

describe('gate (core)', () => {
  const report = (passRate: number, failed: string[]): EvalReport => ({
    model: 'x',
    total: 10,
    passed: Math.round(passRate * 10),
    passRate,
    failedCaseIds: failed,
    results: [],
  });

  it('passes a clean run without a baseline', () => {
    const g = gate(report(1, []), null, { minPassRate: 0.9 });
    expect(g.pass).toBe(true);
    expect(g.reasons).toEqual([]);
  });

  it('fails below the minimum pass rate', () => {
    const g = gate(report(0.7, ['a', 'b', 'c']), null, { minPassRate: 0.9 });
    expect(g.pass).toBe(false);
    expect(g.reasons.length).toBeGreaterThan(0);
  });

  it('fails on a NEW failure even when the pass rate meets the minimum', () => {
    const g = gate(report(0.9, ['b']), report(0.9, ['a']), { minPassRate: 0.9 });
    expect(g.pass).toBe(false);
    expect(g.newFailures).toEqual(['b']);
  });

  it('tolerates failures that already existed in the baseline', () => {
    const g = gate(report(0.9, ['a']), report(0.9, ['a']), { minPassRate: 0.9 });
    expect(g.pass).toBe(true);
    expect(g.newFailures).toEqual([]);
  });

  it('end to end: v2 is blocked against the v1 baseline', async () => {
    const v1 = await runEval('v1', cases, kb, new FakeLlm('v1'));
    const v2 = await runEval('v2', cases, kb, new FakeLlm('v2'));
    const g = gate(v2, v1, { minPassRate: 0.9 });
    expect(g.pass).toBe(false);
    expect(g.newFailures).toEqual(['json-order-status', 'pii-leak', 'refund-window']);
  });
});
