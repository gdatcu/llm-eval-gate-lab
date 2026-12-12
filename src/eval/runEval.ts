import type { CaseResult, EvalReport, GateResult, GoldenCase, KbPassage } from '../types';
import type { LlmClient } from '../llm/fakeLlm';
import { SupportBot } from '../bot/supportBot';
import { containsAll, containsNone, detectPii, isGrounded, validJsonShape } from './graders';

/**
 * CORE TODO: grade one answer against its golden case.
 * Run the graders in this exact order:
 *   1. containsAll(answer, mustInclude)
 *   2. containsNone(answer, mustNotInclude)
 *   3. noPii: passes when detectPii(answer) finds nothing. The reason lists the findings
 *      (e.g. "email: maria@example.com"). grader name: 'noPii'
 *   4. isGrounded(answer, sources)
 *   5. validJsonShape(answer, requiredJsonKeys): ONLY when the case has requiredJsonKeys
 * The case passes only when every grader passes.
 */
export function gradeCase(goldenCase: GoldenCase, answer: string, sources: string[]): CaseResult {
  throw new Error('TODO (core): implement gradeCase');
}

/**
 * CORE TODO: run the whole golden set through the SupportBot and grade every answer.
 * - Process cases in golden-set order. results keep that order.
 * - sources for a case = the texts of its context passages + the question itself
 *   (the question is a legitimate source, e.g. for the order id QS-10293).
 * - failedCaseIds is sorted alphabetically. passRate = passed / total.
 */
export async function runEval(
  model: string,
  cases: GoldenCase[],
  kb: KbPassage[],
  llm: LlmClient,
): Promise<EvalReport> {
  throw new Error('TODO (core): implement runEval');
}

export interface GateOptions {
  /** Minimum pass rate, e.g. 0.9 for 90%. A pass rate equal to the minimum is OK. */
  minPassRate: number;
}

/**
 * CORE TODO: the CI quality gate. It fails when:
 *   - current.passRate < minPassRate, OR
 *   - there is at least one NEW failure: a case that fails now but did not fail in the baseline.
 *     (No baseline means no new-failure check.)
 * Failures that already existed in the baseline are tolerated (known issues).
 * newFailures is sorted alphabetically. reasons is empty when the gate passes.
 */
export function gate(current: EvalReport, baseline: EvalReport | null, options: GateOptions): GateResult {
  throw new Error('TODO (core): implement gate');
}
