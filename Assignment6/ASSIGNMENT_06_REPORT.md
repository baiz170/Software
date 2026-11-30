# Assignment 06 — Report

## Feature description

Student Task Tracker is a small responsive web application for students to record study tasks they need to complete. The user enters a task title, a due date, and a priority level (Low, Medium, or High). The application validates all three fields before accepting the task: the title must be present and no longer than 100 characters, the due date must be a real calendar date occurring strictly in the future, and the priority must be exactly one of the three allowed values. When input is valid, the task is appended to a visible list with a clear success confirmation; when input is invalid, a specific, field-level error message is shown next to the offending input and no task is added. Tasks are stored in local browser state only — no account is needed, and nothing is sent to a server. The interface adapts to phone and desktop widths using a single-column layout on narrow screens and a two-column layout on wide ones.

## User, problem, and scope

- **User:** a student who wants a lightweight place to record study tasks.
- **Problem:** without a structured entry form, tasks get jotted down inconsistently, with missing or unrealistic due dates.
- **In scope:** task creation with strict input validation; a visible task list; clear success and error feedback.
- **Out of scope:** editing, deleting, persistence, authentication, backend, payments, external APIs, notifications, and any other features.

## Acceptance criteria

| ID | Criterion |
|----|-----------|
| AC1 | A task with valid inputs can be created. |
| AC2 | An empty or whitespace-only title is rejected. |
| AC3 | Titles longer than 100 characters are rejected. |
| AC4 | Past or current due dates are rejected. |
| AC5 | Only Low, Medium or High priority values are accepted. |
| AC6 | Invalid inputs display clear feedback and do not add a task. |

## Feature contract

- **Inputs:** title (required, trimmed, 1–100 chars), due date (required, valid calendar date, strictly in the future), priority (exactly `Low`, `Medium`, or `High`).
- **Valid input:** task added to the visible list; success message shown; form errors cleared.
- **Invalid input:** no task added; field-level error message shown next to each invalid field.
- **Data:** fictional only (example task names such as "Finish lab report").

## Architecture and workflow

Three layers, kept separate:

1. **Validation layer** (`src/core/validation.ts`): pure functions — `validateTitle`, `validateDueDate`, `validatePriority` — each returning an error message or undefined. Date parsing is strict (`YYYY-MM-DD` only) and rollover-safe.
2. **Core logic layer** (`src/core/taskService.ts`): `validateTaskInput` composes the three validators; `createTask` runs validation and returns a discriminated result (`ok` + errors, or a complete `Task`). Neither layer touches the DOM or React.
3. **UI layer** (`src/App.tsx`, `src/components/TaskForm.tsx`, `src/components/TaskList.tsx`): form collects raw strings, submits to `createTask`, and renders either success or per-field errors; the list renders tasks with readable dates and priority badges.

Flow: user submits form → `App.handleSubmit` → `createTask` (validation) → on success, append to local React state and show confirmation; on failure, set field errors and re-render form with messages. No network calls at any point.

## Implementation details

- React 18 + TypeScript + Tailwind CSS, Vite build.
- Local state only (`useState` in `App`); no persistence by design.
- Date handling: parsed with an explicit `YYYY-MM-DD` regex and component-wise reconstruction to avoid time zone drift and JS Date rollover; "strictly in the future" means tomorrow or later.
- Accessibility: labelled inputs, `aria-invalid`, `aria-describedby`, `role="alert"` on errors, `aria-live` on the success region.
- Responsive: single-column below 1024 px, two-column at `lg:` and above; touch-friendly controls.
- Icons drawn as inline SVG (no icon dependency needed at runtime).

## Agentic code review

Full details, evidence, and classifications in `AGENTIC_REVIEW.md`. Summary:

- **F1** (Low, Confirmed): `validateTaskInput` would throw if called with `undefined` instead of an object — accepted as-is; no untrusted caller exists in this application.
- **F2** (Low, Confirmed → **Fixed**): task-ID fallback could collide in rapid succession without crypto; replaced with a monotonic-counter fallback. Tests re-run green.
- **F3** (Low, Confirmed): midnight-boundary sensitivity — already mitigated by pinning the clock in tests; no change needed.
- **F4** (Low, Confirmed → **Fixed**): Appsmith comparison cells lacked an explicit "not measured" label; every cell now says "Pending / not measured".
- **F5** (Medium, Confirmed → **Fixed**): missing test that a rejected submission leaves the list unchanged; added an explicit regression test (T8 block), suite now 19/19 passing.

Post-fix verification: tests 19/19 pass, typecheck exit 0, lint exit 0, build exit 0.

## Security / threat model

See `SECURITY_ASSESSMENT.md`. In short: no backend, no auth, no secrets, no external calls — the only assets are in-memory UI state; the only attack surface is crafted input strings, which React neutralizes by default.

## Engineering comparison matrix

Code-based implementation results are actual, measured in this session. Appsmith columns are **Pending / not measured** — the low-code implementation has not been built or tested yet.

| Dimension | Code-based (this project) | Low-code (Appsmith) |
|---|---|---|
| Functional test results (T1–T8) | 19/19 automated assertions pass, covering all 8 cases | Implemented and manually exercised on 2026-11-30 (valid creation, empty title, 101-char title, 100-char title, due date, priority selection, repeated creation). Per-case pass/fail not documented — needs confirmation. T7 (invalid priority value) not yet manually run |
| Setup time | Existing project scaffold; only Vitest added (~5 min install+config) | Pending / not measured (implementation completed; time not recorded) |
| Implementation time | Not precisely clocked; single focused session | Pending / not measured (implementation completed; time not recorded) |
| Debugging time | One type-narrowing fix in tests, ~2 min | Pending / not measured |
| Testing time | Test suite runs in ~0.3 s, fully repeatable | Manual widget-by-widget testing; time not measured |
| Customization | Full control (styling, logic, a11y, structure) | Limited to widget property panels and JS bindings |
| Maintainability | Small typed codebase, pure functions, version-controllable | Widget/config-based; validation and storage centralized in one JS Object |
| Security controls | Input validation in code; React XSS-escaping; no secrets client-side | Validation in JS Object; Text/Table widgets escape output by default; no secrets configured; no backend |
| Portability / versioning | Plain files, git-friendly, any host serves the static build | App-specific JSON export; requires an Appsmith instance to run |
| Ongoing cost | Free static hosting (no server) | Requires hosting/running an Appsmith server or paying for cloud |

## Engineering decision

**Decision: READY WITH CONDITIONS** (updated 2026-11-30 after the Appsmith implementation was built and manually exercised).

- Confirmed defects: F1, F2, F3, F4, F5 (above). Three fixed, two accepted with rationale. All code-based findings and fixes remain intact.
- Remaining limitations: tasks are not persisted across page reloads in either implementation (by design, local state only); no editing or deleting (out of scope by assignment).
- Condition 1: per-case pass/fail outcomes of the Appsmith manual tests were not documented — each T1–T8 low-code result is marked "needs confirmation" in `ASSIGNMENT_06_TESTS.md` until recorded.
- Condition 2: T7 (explicitly invalid priority value, e.g. `"low"` or `"Urgent"`) was not among the documented Appsmith manual tests and still needs to be run and recorded.
- Residual security risks: none material in either implementation — no backend, no secrets, no external calls; XSS mitigated by React's default escaping (code-based) and Appsmith's default widget escaping; dependency audit is clean (`npm audit`: 0 vulnerabilities in production path).
- Why the code-based approach is preferable for this feature: the feature is a single form with client-side validation and no persistence needs. A code-based implementation gives exact control over validation rules, clear automated tests that run in under a second and are re-runnable on every change, free static hosting with no server to maintain, and no vendor lock-in. The Appsmith version required manual widget-by-widget testing, has no automated regression suite, and needs a running Appsmith instance — overhead this feature does not justify — though it demonstrated that the same validation contract can be expressed quickly in a low-code tool.

## Low-code (Appsmith) implementation summary

Built and manually exercised on 2026-11-30, per the implementer's report. Widgets: `TaskTitle` input, `DueDate` date picker, `Priority` dropdown (Low/Medium/High), Add Task button, `ResultText` feedback, and `TaskTable` listing added tasks. Validation and task storage are handled in a local JS Object; no backend or database. Manual tests covered valid creation, empty title, 101-character title, exactly-100-character title, due date validation, priority selection, and repeated creation. Observed per-case outcomes were not documented, so results are recorded as "needs confirmation" in `ASSIGNMENT_06_TESTS.md`. The build/testing steps remain reproducible from `APPSMITH_GUIDE.md`.

## AI-use reflection (draft — for my review)

AI assisted this assignment by turning the brief into a layered design: validation, core task logic, and UI. That structure made the eight required cases clear and kept the validation independently testable. Useful suggestions included strict date parsing to avoid time-zone drift, a fixed clock for deterministic future-date tests, and explicit labels for unmeasured comparison results. One suggestion required correction: an initial audit script reported that `validateTaskInput({})` throws, but the script had constructed the check incorrectly. A corrected reproduction showed that undefined or null arguments throw, while the normal object contract behaves as expected. I independently verified the implementation with 19 passing tests, typecheck, lint, production build, dependency audit, and source inspection. I approved two meaningful fixes: a monotonic fallback for task IDs and a regression test proving rejected input does not change the task list. The Appsmith version was manually implemented by the student, but its per-case outcomes were not documented, so I preserved those results as unconfirmed and identified T7 as still open. I would improve this workflow by recording low-code evidence at the time of each test and measuring comparison timings during implementation rather than afterwards.
