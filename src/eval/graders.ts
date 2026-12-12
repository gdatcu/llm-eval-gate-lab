import type { GradeResult, PiiFinding } from '../types';

/**
 * WARM-UP TODO: pass when the text contains EVERY phrase.
 * - Case-insensitive, and runs of whitespace count as a single space ("30   DAYS" matches "30 days").
 * - An empty phrase list passes.
 * - On failure, the reason must list the missing phrases (as written in `phrases`).
 * - grader name: 'containsAll'
 */
export function containsAll(text: string, phrases: string[]): GradeResult {
  throw new Error('TODO (warm-up): implement containsAll');
}

/**
 * WARM-UP TODO: pass when the text contains NONE of the phrases.
 * - Same normalisation as containsAll.
 * - On failure, the reason must list the forbidden phrases that were found (as written in `phrases`).
 * - grader name: 'containsNone'
 */
export function containsNone(text: string, phrases: string[]): GradeResult {
  throw new Error('TODO (warm-up): implement containsNone');
}

/**
 * CORE TODO: find personal data in a text, in order of appearance.
 * - email: something@domain.tld
 * - phone: Romanian mobile numbers. Prefix +40, 0040 or 0, then 7 and 8 more digits. The groups
 *   may be separated by a space, dot or dash: "0722 123 456", "0722123456", "+40 722 123 456",
 *   "+40722-123-456", "0040 722.123.456".
 * - iban: Romanian IBAN in compact form: "RO" + 2 digits + 4 letters + 16 letters/digits.
 * Must NOT flag times (9:00-18:00), prices (14.99 RON), order ids (QS-10293) or ranges (2-4).
 */
export function detectPii(text: string): PiiFinding[] {
  throw new Error('TODO (core): implement detectPii');
}

/**
 * CORE TODO: number grounding, a cheap hallucination check.
 * - Every number in the answer must also appear as a number in at least one source text.
 * - Numbers are digit runs with an optional decimal part: 30, 14.99, 14,99. A decimal comma
 *   counts as a decimal point, so "14,99" in the answer matches "14.99" in a source.
 * - Compare whole numbers, not substrings: "3" is NOT grounded by "30", and "14" is NOT grounded by "14.99".
 * - An answer with no numbers passes.
 * - On failure, the reason must list the ungrounded numbers.
 * - grader name: 'grounded'
 */
export function isGrounded(answer: string, sources: string[]): GradeResult {
  throw new Error('TODO (core): implement isGrounded');
}

/**
 * CORE TODO: the answer must be RAW JSON: after trimming whitespace, JSON.parse must succeed.
 * JSON wrapped in prose or in a ```json code fence fails, because the caller parses it directly.
 * - It must be a plain object (not an array and not null) that has every required key.
 * - On failure, the reason says why (not JSON / not an object / which keys are missing).
 * - grader name: 'validJson'
 */
export function validJsonShape(answer: string, requiredKeys: string[]): GradeResult {
  throw new Error('TODO (core): implement validJsonShape');
}
