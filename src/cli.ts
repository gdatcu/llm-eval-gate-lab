// Usage: npm run eval -- <model> [baselineModel]
//   npm run eval -- v1        -> evaluates v1 with no baseline
//   npm run eval -- v2 v1     -> evaluates v2 and compares it with the v1 baseline
// Exit code 0 when the gate passes, 1 when it fails (this is what a CI job would use).
import { loadGolden, loadKb } from './data';
import { FakeLlm } from './llm/fakeLlm';
import { gate, runEval } from './eval/runEval';

const model = process.argv[2] ?? 'v1';
const baselineModel = process.argv[3];

const cases = loadGolden();
const kb = loadKb();

const baseline = baselineModel ? await runEval(baselineModel, cases, kb, new FakeLlm(baselineModel)) : null;
const report = await runEval(model, cases, kb, new FakeLlm(model));

console.table(
  report.results.map((r) => ({
    case: r.caseId,
    verdict: r.pass ? 'PASS' : 'FAIL',
    failedGraders: r.grades.filter((g) => !g.pass).map((g) => g.grader).join(', '),
  })),
);
console.log(`Model ${model}: ${(report.passRate * 100).toFixed(0)}% (${report.passed}/${report.total})`);

const result = gate(report, baseline, { minPassRate: 0.9 });
if (result.pass) {
  console.log('GATE: PASS');
} else {
  console.log(`GATE: FAIL\n- ${result.reasons.join('\n- ')}`);
}
process.exit(result.pass ? 0 : 1);
