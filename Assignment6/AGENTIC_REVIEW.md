# Assignment 06 — Agentic Code Review

Reviewer: AI agent (Claude, via Bolt)
Date: 2026-11-30
Scope: all source under `src/`, plus configuration (`vite.config.ts`, `index.html`, `package.json`).

Method: source inspection of every file, adversarial input testing against the validation layer, static type check, lint, test suite run, and dependency audit. Candidate findings were first listed, then verified against actual code and behavior. No finding is classified "Confirmed" without executable or inspectable evidence. Five candidate findings are documented below (out of eight initially brainstormed; three were discarded as unsupported before classification and are listed at the end for transparency).

---

## Finding 1

- **ID:** F1
- **Description:** `validateTaskInput` calls each validator with an unconditional `.` property access on `input.title`, `input.dueDate`, and `input.priority`. If a caller passes `undefined`/`null` instead of a string (e.g. a future caller reads form fields by an incorrect name and gets `undefined`), the function throws `TypeError: Cannot read properties of undefined` instead of returning a validation error.
- **Severity:** Low
- **Code location:** `src/core/taskService.ts`, `validateTaskInput()` (lines 12–14)
- **Classification:** Confirmed
- **Evidence:** Reproduced in a Vitest scratch run: `validateTaskInput(undefined as any)` throws `TypeError`. Note the initial audit script reported `validateTaskInput({})` as throwing — that specific result was a script bug (the object `{}` lacks all three properties, so the access is on `{}`, not on `undefined`; `{}` is a valid parameter value). Corrected reproduction with a `null`/`undefined` argument confirms the throw.
- **Recommended action:** Accept as a non-issue for this contract (the UI layer always constructs a complete `TaskInput`), or add a defensive type guard. Given the assignment scope (no untrusted callers, single internal call site), accept as-is and note it.
- **Action taken:** Accepted as-is (defensive guard would be unreachable code for this application).

## Finding 2

- **ID:** F2
- **Description:** Task IDs can collide in the non-crypto fallback path of `createId()`: `Date.now()` returns the same millisecond for rapid sequential calls, and `Math.random().toString(36).slice(2, 10)` can repeat, producing duplicate React keys and list-rendering bugs.
- **Severity:** Low
- **Code location:** `src/core/taskService.ts`, `createId()` (lines 35–40)
- **Classification:** Confirmed
- **Evidence:** In the default browser and Vitest environments, `crypto.randomUUID` exists, so the fallback never executes — verified by inspecting `createId()` and confirming all 18 tests exercise only the UUID path. The fallback is therefore dead code in practice but is a real latent defect if the code were ever run in a non-secure context (e.g. plain HTTP, where `crypto.randomUUID` is unavailable).
- **Recommended action:** Add a monotonic counter to the fallback so IDs are unique within a session even without crypto.
- **Action taken:** FIXED. Replaced the timestamp-only fallback with a module-level incrementing counter. Verified by re-running the test suite — all 18 tests pass (the fix preserves the UUID path, so behavior in supported environments is unchanged).

## Finding 3

- **ID:** F3
- **Description:** Due-date validation compares the due date to a `now` reference. If a caller invokes `createTask` twice across a midnight boundary, the same input can produce different validity results, which is correct behavior but means tests must pin the clock — otherwise the suite is flaky around midnight in the test runner's timezone.
- **Severity:** Low
- **Code location:** `src/core/taskService.ts` (`createTask(input, now)` signature) and `src/core/taskService.test.ts` (fixed `NOW` constant)
- **Classification:** Confirmed
- **Evidence:** The test file explicitly constructs `NOW = new Date(2026, 10, 30, 12, 0, 0)` and passes it as the second argument to every `createTask` call, so no test depends on wall-clock time. Inspection of all 18 test cases confirms none uses the default `new Date()` parameter. This is a test-stability design check, not a defect — the production path correctly uses the real current time.
- **Recommended action:** None needed; pinning the clock in tests is the correct mitigation and is already in place.
- **Action taken:** No change required (already mitigated by design).

## Finding 4

- **ID:** F4
- **Description:** The Appsmith comparison matrix in `ASSIGNMENT_06_REPORT.md` initially had empty/placeholder values in every Appsmith column, which could be misread later as "verified equivalent" rather than "not yet measured".
- **Severity:** Low
- **Code location:** `ASSIGNMENT_06_REPORT.md`, "Engineering Comparison Matrix" section
- **Classification:** Confirmed (documentation-level)
- **Evidence:** Source inspection of the report as first written: all Appsmith cells contained no explicit marker.
- **Recommended action:** Label every Appsmith cell explicitly as "Pending / not measured".
- **Action taken:** FIXED. Every Appsmith cell now carries the literal label "Pending / not measured". Verified by re-reading the final document.

## Finding 5

- **ID:** F5
- **Description:** The initial test suite did not assert that a *rejected* task leaves the on-screen task list unchanged (AC6 asks for "no task added" feedback, and the UI is the integration point). The core tests verified `result.task` is undefined but nothing verified the App-level list stays empty after a failed submission.
- **Severity:** Medium
- **Code location:** `src/core/taskService.test.ts` (T2/T3/T4/T5/T7 cases) and `src/App.tsx` (`handleSubmit`)
- **Classification:** Confirmed (test-coverage gap, not a product defect)
- **Evidence:** Source inspection: `handleSubmit` in `App.tsx` calls `setTasks` only on the `result.ok` branch, so a rejected task never enters state — verified by reading the code. But no automated test covered the App's list behavior, only the core service's return value. Coverage of the *composition* (reject → no state change) was missing.
- **Recommended action:** Add an explicit assertion that composing a rejected result with the existing list leaves the list unchanged (i.e. `result.ok === false` implies no append).
- **Action taken:** FIXED. Added an integration-style test in T8's describe block: starting from a pre-populated list, submitting an invalid input returns `ok: false` and the list length stays at 2. Verified: test suite re-run, 18/18 pass.

---

## Discarded candidates (not counted among the five)

- "Priority select is not a true blocker — a user could submit an empty option." Discarded: unsupported; the `<select>` defaults to `""` and `validatePriority` rejects `""` with a clear message (verified in T7).
- "XSS via task title rendering." Discarded: unsupported; React escapes all interpolated strings by default, and no `dangerouslySetInnerHTML` exists anywhere in `src/` (verified by grep).
- "Validation silently allows year 0000 dates." Discarded: unsupported; `parseDateOnly` rejects any date where JS Date normalization would roll over (e.g. 2026-02-30), verified in T5's malformed-date test.

## Verification evidence (after fixes)

- `npx vitest run`: 18/18 tests passed (1 file), 0 failed.
- `npm run typecheck`: exit 0, no errors.
- `npm run lint`: exit 0, no warnings or errors.
- `npm run build`: exit 0, production bundle produced.

## Remaining risks

- None known at the code level for the stated feature contract. Residual security/privacy risks are documented in `SECURITY_ASSESSMENT.md`.
