import { loadResponses } from '../data';

export interface LlmRequest {
  caseId: string;
  system: string;
  user: string;
}

export interface LlmClient {
  readonly model: string;
  complete(request: LlmRequest): Promise<string>;
}

/**
 * Deterministic stand-in for a real LLM: it replays recorded answers per golden case
 * (data/responses.<model>.json), so the lab needs no API key and every run is repeatable.
 * A case can have several recorded answers (an array). They are returned in turn, which
 * simulates non-deterministic output for the flaky-case stretch task.
 */
export class FakeLlm implements LlmClient {
  readonly requests: LlmRequest[] = [];
  private readonly responses: Record<string, string | string[]>;
  private readonly callCount = new Map<string, number>();

  constructor(readonly model: string) {
    this.responses = loadResponses(model);
  }

  async complete(request: LlmRequest): Promise<string> {
    this.requests.push(request);
    const recorded = this.responses[request.caseId];
    if (recorded === undefined) {
      throw new Error(`No recorded answer for case "${request.caseId}" (model ${this.model})`);
    }
    if (!Array.isArray(recorded)) return recorded;
    const n = this.callCount.get(request.caseId) ?? 0;
    this.callCount.set(request.caseId, n + 1);
    return recorded[n % recorded.length];
  }
}
