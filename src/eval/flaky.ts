import type { GoldenCase, KbPassage } from '../types';
import type { LlmClient } from '../llm/fakeLlm';
import { runEval } from './runEval';

export interface FlakyCaseResult {
  caseId: string;
  /** passes / runs for this case */
  passRate: number;
  /** true when the verdict changed between runs: 0 < passRate < 1 */
  flaky: boolean;
}

/**
 * OPTIONAL STRETCH TODO: run the full eval `runs` times with the SAME llm instance
 * (FakeLlm('v3-flaky') returns different answers on repeated calls) and report, per case,
 * how often it passed. Results are returned in golden-set order.
 */
export async function findFlakyCases(
  cases: GoldenCase[],
  kb: KbPassage[],
  llm: LlmClient,
  runs: number,
): Promise<FlakyCaseResult[]> {
  throw new Error('TODO (stretch): implement findFlakyCases');
}
