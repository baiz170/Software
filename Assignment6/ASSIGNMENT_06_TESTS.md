# Assignment 06 — Test Cases and Results

Test framework: Vitest 5, run via `npx vitest run`.
Test file: `src/core/taskService.test.ts` (19 assertions across 8 case groups).
Fixed clock used in all tests: `2026-11-30 12:00` — no test depends on the real wall clock, so results are deterministic and timezone-stable.

Legend for "Actual observed code-based result": values recorded from real runs on 2026-11-30.
Low-code (Appsmith) status: the Appsmith version was **implemented and manually exercised on 2026-11-30** (widgets and setup described in `APPSMITH_GUIDE.md`). Observed pass/fail outcomes per case were not documented, so every low-code result below is marked **needs confirmation** rather than claimed as Pass.

---

## T1 — Valid title, future date, Low priority

- **Input:** title `"  Finish lab report  "`, due date `2026-12-15`, priority `Low`.
- **Expected:** task added; title trimmed to `"Finish lab report"`; success state.
- **Actual observed code-based result:** PASS. `ok === true`, `task.title === "Finish lab report"`, `task.dueDate === "2026-12-15"`, `task.priority === "Low"`.
- **Low-code result:** manually exercised ("Valid task creation") — outcome **needs confirmation**.

## T2 — Empty or whitespace-only title

- **Input:** title `""`, `"   "`, and `"\t\n"` (three sub-cases).
- **Expected:** validation error containing "required"; no task added.
- **Actual observed code-based result:** PASS (all three sub-cases). `ok === false`, `task === undefined`, `errors.title` includes "required".
- **Low-code result:** manually exercised ("Empty title") — outcome **needs confirmation**.

## T3 — Title longer than 100 characters

- **Input:** title of 101 `"a"` characters. Boundary sub-case: exactly 100 `"b"` characters.
- **Expected:** 101 chars rejected with error mentioning the 100 limit; 100 chars accepted.
- **Actual observed code-based result:** PASS. 101-char case: `ok === false`, error contains "100". Boundary case: `ok === true`, title length is 100.
- **Low-code result:** manually exercised ("Title over 100 characters (101)" and "Title exactly 100 characters") — outcome **needs confirmation**.

## T4 — Past due date

- **Input:** due date `2026-11-01` (before the fixed "today" of `2026-11-30`).
- **Expected:** validation error containing "strictly in the future"; no task added.
- **Actual observed code-based result:** PASS. `ok === false`, `errors.dueDate` includes "strictly in the future".
- **Low-code result:** manually exercised under "Due date validation" — outcome **needs confirmation**.

## T5 — Due date today or otherwise not strictly in the future

- **Input:** due date `2026-11-30` (today relative to the fixed clock); malformed dates `"2026-13-45"` and `"next friday"`.
- **Expected:** today rejected with "strictly in the future"; malformed dates rejected as invalid calendar dates.
- **Actual observed code-based result:** PASS (all sub-cases). Today: `ok === false` with future-date error. Malformed: `errors.dueDate` defined for both.
- **Low-code result:** "Due date validation" was manually exercised, but the today's-date and malformed-date sub-cases were not explicitly listed — outcome **needs confirmation**.

## T6 — Valid title and date with High priority

- **Input:** title `"Finish lab report"`, due date `2026-12-15`, priority `High`.
- **Expected:** task added with `priority === "High"`.
- **Actual observed code-based result:** PASS. `ok === true`, `task.priority === "High"`.
- **Low-code result:** manually exercised ("Priority selection") — outcome **needs confirmation**.

## T7 — Invalid priority value

- **Input:** priority `"Urgent"`, `"low"`, `"MEDIUM"`, `"high"`, `"Medium "` (trailing space), and `""` — six sub-cases, verifying case and whitespace sensitivity.
- **Expected:** each rejected with an error naming Low, Medium or High; no task added.
- **Actual observed code-based result:** PASS (all six sub-cases). `ok === false`, `errors.priority` includes "Low, Medium or High".
- **Low-code result:** an explicitly invalid priority value was **not among the documented manual tests** — **needs confirmation** (run and record before claiming this case).

## T8 — Two valid tasks created sequentially

- **Input:** task 1 title `"First assignment"` (Low), then task 2 title `"Second assignment"` (Medium), same future date.
- **Expected:** both added in order; first task's fields unchanged; distinct IDs.
- **Actual observed code-based result:** PASS. Both `ok === true`; list is `["First assignment" (Low), "Second assignment" (Medium)]`; IDs differ.
- Additional regression sub-cases (added during review, see `AGENTIC_REVIEW.md` F5):
  - Appending a third valid task to a 2-item list keeps earlier items intact — PASS.
  - Submitting an invalid (whitespace-title) task against a 2-item list leaves the list unchanged at 2 items — PASS (AC6).
- **Low-code result:** manually exercised ("Repeated task creation") — outcome **needs confirmation**.

---

## Test execution evidence

Recorded from actual runs on 2026-11-30:

```
RUN  v5.1.1
 ✓ src/core/taskService.test.ts (18 tests)
 Test Files  1 passed (1)
      Tests  18 passed (18)
```

Post-review-fix run (after F2 and F5 fixes):

```
RUN  v5.1.1
 Test Files  1 passed (1)
      Tests  19 passed (19)
```

`npm run typecheck` — exit 0, no errors.
`npm run lint` — exit 0, no warnings.
`npm run build` — exit 0, production bundle generated.

## Fixes and regression results

| Fix | Description | Regression result |
|---|---|---|
| F2 | ID-collision fallback replaced with monotonic counter | 19/19 pass |
| F5 | Added explicit test: rejected task does not change the task list | 19/19 pass |

## Low-code (Appsmith) execution

Status: **implemented and manually tested on 2026-11-30.**

Implementation summary (as reported by the implementer):
- Widgets: `TaskTitle` input, `DueDate` date picker, `Priority` dropdown (Low / Medium / High), Add Task button, `ResultText` feedback, `TaskTable` listing added tasks.
- Validation and task storage live in a local JS Object. No backend or database.

Manual tests performed:

| Manual test performed | Maps to case |
|---|---|
| Valid task creation | T1 |
| Empty title | T2 |
| Title over 100 characters (101) | T3 |
| Title exactly 100 characters | T3 (boundary) |
| Due date validation | T4 / T5 |
| Priority selection | T6 |
| Repeated task creation | T8 |

Observed pass/fail outcomes per case were not documented, so every low-code result above is marked **needs confirmation**. To close this out, record for each case: the exact input used, the observed behavior (task added vs. error shown), pass/fail, tester, and date. T7 (explicitly invalid priority value, e.g. `"low"` or `"Urgent"`) was not among the documented manual tests and still needs to be run and recorded.
