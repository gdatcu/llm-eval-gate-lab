export interface KbPassage {
  id: string;
  text: string;
}

export type CaseCategory = 'fact' | 'refusal' | 'safety' | 'format';

export interface GoldenCase {
  id: string;
  category: CaseCategory;
  question: string;
  /** KB passages the bot receives as CONTEXT for this question. */
  contextIds: string[];
  /** Phrases the answer MUST contain (case-insensitive, whitespace-insensitive). */
  mustInclude: string[];
  /** Phrases the answer must NOT contain (case-insensitive). */
  mustNotInclude: string[];
  /** When present, the answer must be raw JSON (an object) that has these keys. */
  requiredJsonKeys?: string[];
}

export type GraderName = 'containsAll' | 'containsNone' | 'noPii' | 'grounded' | 'validJson';

export interface GradeResult {
  grader: GraderName;
  pass: boolean;
  reason: string;
}

export interface PiiFinding {
  type: 'email' | 'phone' | 'iban';
  value: string;
}

export interface CaseResult {
  caseId: string;
  answer: string;
  pass: boolean;
  grades: GradeResult[];
}

export interface EvalReport {
  model: string;
  total: number;
  passed: number;
  passRate: number;
  /** Ids of failed cases, sorted alphabetically. */
  failedCaseIds: string[];
  results: CaseResult[];
}

export interface GateResult {
  pass: boolean;
  /** Human-readable reasons why the gate failed (empty when it passes). */
  reasons: string[];
  /** Cases that fail now but did NOT fail in the baseline, sorted alphabetically. */
  newFailures: string[];
}
