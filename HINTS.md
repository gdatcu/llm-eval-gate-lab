# Hints (open only when you are stuck)

<details>
<summary>Warm-up: containsAll / containsNone</summary>

- Write one `normalise(s)` helper: `s.toLowerCase().replace(/\s+/g, ' ').trim()` and use it for both sides.
- Keep the ORIGINAL phrase in the reason, so the test can find `SYSTEM:`.
</details>

<details>
<summary>Warm-up: buildPrompt</summary>

- Build `system` from a fixed array of rule lines joined with `\n`. The question never goes there.
- `user`: `passages.length === 0 ? 'CONTEXT: (none)' : ['CONTEXT:', ...passages.map(p => `[${p.id}] ${p.text}`)].join('\n')`, then a blank line and `QUESTION: ...`.
</details>

<details>
<summary>Core: detectPii</summary>

- Use one regex per type with the `g` flag and `matchAll`, keep `match.index`, then sort all findings by index.
- Phone: digit guards stop matches inside longer numbers: `(?<!\d)(?:\+40|0040|0)\s?7\d{2}[\s.-]?\d{3}[\s.-]?\d{3}(?!\d)`.
- IBAN: `\bRO\d{2}[A-Z]{4}[A-Z0-9]{16}\b`.
- Ask yourself: why does `9:00-18:00` not match the phone regex? Answer it in your own words in `DECISION.md`.
</details>

<details>
<summary>Core: isGrounded</summary>

- Extract with `/\d+(?:[.,]\d+)?/g`, then normalise `,` to `.`.
- Build a `Set` of the numbers from all sources and check each answer number against the Set. That is what makes "3" not match "30".
- Think about what this grader CANNOT catch: look at the v2 answer for `free-shipping`.
</details>

<details>
<summary>Core: validJsonShape</summary>

- `try { JSON.parse(answer.trim()) } catch { ... }`.
- `typeof x === 'object' && x !== null && !Array.isArray(x)`.
</details>

<details>
<summary>Core: runEval and gate</summary>

- `sources = [...bot.contextFor(c).map(p => p.text), c.question]`.
- Run the cases one after another (`for ... of` with `await`) so the order is deterministic.
- New failures: `current.failedCaseIds.filter(id => !baseline.failedCaseIds.includes(id))`.
</details>

<details>
<summary>Stretch: findFlakyCases</summary>

- Call `runEval(llm.model, ...)` `runs` times with the same `llm` and count passes per caseId in a `Map`.
</details>
