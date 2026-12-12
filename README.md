# LLM Eval Gate Lab · Build an eval gate that blocks LLM regressions

A 2-hour hands-on lab from [QualiAdept](https://lms.qualiadept.eu). It goes with the article [Career Radar #01: What's Rising and What's Cooling for QA, Java and AI Engineers](https://lms.qualiadept.eu/en/articles/career-radar-01-qa-java-ai-market.html) ([RO](https://lms.qualiadept.eu/ro/articles/career-radar-01-piata-qa-java-ai.html)).

**Estimated time:** core about 2 hours (warm-up 20 min + core 80-90 min). Stretch tasks are optional.
**Stack:** Node.js 20+ · TypeScript · Vitest (no API key needed: the "LLM" replays recorded answers)

## Why this matters

Teams now ship features built on LLMs, and QA job ads increasingly ask for **LLM evaluation**:
golden datasets, graders, hallucination and safety checks, and CI gates. It is the most direct way
to turn classic test-automation skills into "AI quality" skills. The rule of the trade: traditional
QA checks pass/fail, while LLM eval grades answers against a rubric and a golden set, then gates
releases in CI. You are building exactly that, by hand, so you understand what tools like
promptfoo, DeepEval or Ragas automate.

## The scenario

**QualiBot** is the support bot of the fictional shop QualiShop. It answers from a small knowledge base
(`data/kb.json`). The team wants to switch from model **v1** to a cheaper **v2** with a new prompt.
Your job: build the eval suite and the quality gate that tells the team whether v2 can ship.

- `data/golden.json`: 10 golden cases (facts, refusal, safety, JSON format)
- `data/responses.v1.json` / `responses.v2.json`: recorded answers of the two model versions
- `data/responses.v3-flaky.json`: non-deterministic answers (stretch)

## Setup (Windows, PowerShell or cmd)

```powershell
node -v          # must be v20 or newer
npm install
npm test         # starts RED: every TODO throws. Your job is to turn it green.
```

## Tasks

### Warm-up (about 20 min)
1. `src/eval/graders.ts`: `containsAll`, `containsNone`
2. `src/bot/supportBot.ts`: `buildPrompt`

### Core (about 80-90 min)
3. `detectPii`: emails, Romanian mobile numbers, Romanian IBANs, with no false positives
4. `isGrounded`: number-grounding hallucination check
5. `validJsonShape`: raw JSON with the required keys
6. `src/eval/runEval.ts`: `gradeCase`, `runEval`, `gate`
7. Run the gate like CI would:
   ```powershell
   npm run eval -- v1        # expect: GATE: PASS (exit code 0)
   npm run eval -- v2 v1     # expect: GATE: FAIL (exit code 1) with 3 new failures
   ```
8. Write 3-5 sentences in `DECISION.md`: should v2 ship? What does the gate catch, and what does it miss?
   (Hint: compare the v2 `free-shipping` answer with the knowledge base.)

### Optional stretch
- **S1 · Flaky answers:** implement `src/eval/flaky.ts` and run `npm run test:stretch`.
- **S2 · Prompt regression:** add a Vitest snapshot test (`toMatchSnapshot()`) for `buildPrompt`, so any prompt change shows up in code review.
- **S3 · CI:** add `.github/workflows/eval-gate.yml` that runs `npm ci`, `npm run typecheck`, `npm test` and `npm run eval -- v1` on every push.
- **S4 · Your own cases:** add 3 golden cases of your own (for example an indirect prompt injection in a KB passage, or an IBAN written in groups of 4) and record answers for them.

## Acceptance criteria

| # | Criterion | How it is checked |
|---|-----------|-------------------|
| 1 | Warm-up graders and prompt builder | `tests/core/graders.test.ts` (containsAll / containsNone), `tests/core/supportBot.test.ts` |
| 2 | PII detection, no false positives | `detectPii` tests |
| 3 | Number grounding with whole-number matching | `isGrounded` tests |
| 4 | Strict JSON contract | `validJsonShape` tests |
| 5 | Eval runner: v1 = 100%, v2 = 70% with exactly 3 known failures | `tests/core/eval.test.ts` |
| 6 | Gate: threshold + "no new failures" rule | `gate` tests |
| 7 | CLI exit codes: 0 for v1, 1 for v2 vs v1 | `npm run eval` |
| 8 | `npm run typecheck` is clean | `tsc --noEmit` |
| 9 | DECISION.md with a reasoned recommendation | self-review or peer review |

**Done = `npm test` green + `npm run typecheck` clean + DECISION.md written.**

Stuck? Open `HINTS.md`, one section at a time.

## How to work on it

1. Fork or clone this repo: `git clone https://github.com/gdatcu/llm-eval-gate-lab.git`
2. Work on your own branch. The tests start red on purpose; there is no solution in this repo.
3. When you are done, compare your `DECISION.md` with someone else's: the interesting part is
   what the gate *misses*, not only what it catches.

## Feedback

This is the first public version of the lab. If `npm install`, a test or an instruction doesn't
work on your machine, please open an issue with your Node version, OS and the exact error.
Pinned versions: vitest 2.1.8, typescript 5.7.2, tsx 4.19.2, @types/node 22.10.2.

## License

[MIT](LICENSE). You can use, adapt and share this lab, including in your own courses or workshops; please keep the copyright notice.
