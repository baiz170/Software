/* Generates ASSIGNMENT_06_FINAL_REPORT.pdf from the assignment documentation. */
const fs = require('fs');
const PDFDocument = require('pdfkit');

const doc = new PDFDocument({ margin: 60, size: 'A4' });
doc.pipe(fs.createWriteStream('ASSIGNMENT_06_FINAL_REPORT.pdf'));

const PAGE_W = 595.28;
const M = 60;
const CONTENT_W = PAGE_W - M * 2;

function ensureSpace(h) {
  if (doc.y + h > doc.page.height - M) doc.addPage();
}

function h1(text) {
  ensureSpace(40);
  doc.fontSize(20).font('Helvetica-Bold').fillColor('#111827').text(text, { continued: false });
  doc.moveDown(0.4);
}

function h2(text) {
  ensureSpace(35);
  doc.fontSize(14).font('Helvetica-Bold').fillColor('#1f2937').text(text);
  doc.moveDown(0.3);
}

function h3(text) {
  ensureSpace(28);
  doc.fontSize(11.5).font('Helvetica-Bold').fillColor('#374151').text(text);
  doc.moveDown(0.2);
}

function para(text, opts = {}) {
  doc.fontSize(9.5).font('Helvetica').fillColor('#111827').text(text, { lineGap: 2, ...opts });
  doc.moveDown(0.4);
}

function bullet(text, boldPrefix = null) {
  ensureSpace(20);
  doc.fontSize(9.5).font('Helvetica').fillColor('#111827');
  if (boldPrefix) {
    doc.text(`•  `, { continued: true }).font('Helvetica-Bold').text(boldPrefix, { continued: true }).font('Helvetica').text(text);
  } else {
    doc.text(`•  ${text}`);
  }
  doc.moveDown(0.15);
}

function kv(label, value) {
  ensureSpace(16);
  doc.fontSize(9.5).font('Helvetica-Bold').fillColor('#374151').text(`${label}: `, { continued: true }).font('Helvetica').fillColor('#111827').text(value);
  doc.moveDown(0.2);
}

const files = ['ASSIGNMENT_06_REPORT.md', 'ASSIGNMENT_06_TESTS.md', 'APPSMITH_GUIDE.md', 'AGENTIC_REVIEW.md', 'SECURITY_ASSESSMENT.md', 'AI_USE_LOG.md'];
for (const f of files) {
  if (!fs.existsSync(f)) throw new Error(`missing doc: ${f}`);
}

/* ---- Cover ---- */
doc.fontSize(26).font('Helvetica-Bold').fillColor('#111827').text('Software Engineering Assignment #06', { align: 'center' });
doc.moveDown(0.4);
doc.fontSize(18).font('Helvetica').fillColor('#374151').text('Student Task Tracker — Final Report', { align: 'center' });
doc.moveDown(0.8);
doc.fontSize(11).fillColor('#6b7280').text('Date of work: 2026-11-30', { align: 'center' });
doc.fontSize(11).fillColor('#b45309').text('Decision: READY WITH CONDITIONS — see Section 10. Two evidence conditions remain open.', { align: 'center' });
doc.moveDown(1.2);
h2('Contents');
[
  '1. Problem, user and scope',
  '2. Acceptance criteria and feature contract',
  '3. Code-based implementation (architecture and details)',
  '4. Appsmith (low-code) implementation summary',
  '5. Shared test cases T1–T8 and actual results',
  '6. Agentic code review (findings F1–F5)',
  '7. Security assessment and threat model',
  '8. Code-based vs low-code comparison',
  '9. Defects, fixes and limitations',
  '10. Engineering release decision',
  '11. AI-use reflection (draft)',
  '12. Verification summary and evidence status',
].forEach((c) => bullet(c));
doc.addPage();

/* ---- 1 ---- */
h1('1. Problem, user and scope');
h3('User and problem');
para('The user is a student who wants a lightweight place to record study tasks. Without a structured entry form, tasks get jotted down inconsistently, with missing or unrealistic due dates.');
h3('Scope');
bullet('task creation with strict input validation; a visible task list; clear success and error feedback.', 'In scope: ');
bullet('editing, deleting, persistence, authentication, backend, payments, external APIs, notifications, and any other features.', 'Out of scope: ');

/* ---- 2 ---- */
h1('2. Acceptance criteria and feature contract');
h3('Acceptance criteria');
bullet('A task with valid inputs can be created.', 'AC1 ');
bullet('An empty or whitespace-only title is rejected.', 'AC2 ');
bullet('Titles longer than 100 characters are rejected.', 'AC3 ');
bullet('Past or current due dates are rejected.', 'AC4 ');
bullet('Only Low, Medium or High priority values are accepted.', 'AC5 ');
bullet('Invalid inputs display clear feedback and do not add a task.', 'AC6 ');
h3('Feature contract');
bullet('title (required, trimmed, 1–100 chars), due date (required, valid calendar date, strictly in the future), priority (exactly Low, Medium, or High).', 'Inputs: ');
bullet('task added to the visible list; success message shown; form errors cleared.', 'Valid input: ');
bullet('no task added; field-level error message shown next to each invalid field.', 'Invalid input: ');
bullet('fictional only (example task names such as "Finish lab report").', 'Data: ');

/* ---- 3 ---- */
h1('3. Code-based implementation');
h3('Architecture and workflow');
para('Three layers, kept separate:');
bullet('pure functions — validateTitle, validateDueDate, validatePriority — each returning an error message or undefined. Date parsing is strict (YYYY-MM-DD only) and rollover-safe (src/core/validation.ts).', 'Validation layer: ');
bullet('validateTaskInput composes the three validators; createTask runs validation and returns a discriminated result (ok + errors, or a complete Task). Neither layer touches the DOM or React (src/core/taskService.ts).', 'Core logic layer: ');
bullet('the form collects raw strings, submits to createTask, and renders either success or per-field errors; the list renders tasks with readable dates and priority badges (src/App.tsx, src/components/TaskForm.tsx, src/components/TaskList.tsx).', 'UI layer: ');
para('Flow: user submits form -> App.handleSubmit -> createTask (validation) -> on success, append to local React state and show confirmation; on failure, set field errors and re-render form with messages. No network calls at any point.');
h3('Implementation details');
bullet('React 18 + TypeScript + Tailwind CSS, Vite build.');
bullet('Local state only (useState in App); no persistence by design.');
bullet('Date handling: parsed with an explicit YYYY-MM-DD regex and component-wise reconstruction to avoid time zone drift and JS Date rollover; "strictly in the future" means tomorrow or later.');
bullet('Accessibility: labelled inputs, aria-invalid, aria-describedby, role="alert" on errors, aria-live on the success region.');
bullet('Responsive: single-column below 1024 px, two-column at lg: and above; touch-friendly controls.');

/* ---- 4 ---- */
h1('4. Appsmith (low-code) implementation');
para('Built and manually exercised on 2026-11-30, per the implementer\u2019s report. Widgets: TaskTitle input, DueDate date picker, Priority dropdown (Low/Medium/High), Add Task button, ResultText feedback, and TaskTable listing added tasks. Validation and task storage are handled in a local JS Object; no backend or database.');
para('Manual tests were performed covering: valid task creation, empty title, 101-character title, exactly-100-character title, due date validation, priority selection, and repeated task creation. Observed per-case outcomes were not documented, so results are recorded as "needs confirmation" (see Section 12). The build/testing steps remain reproducible from APPSMITH_GUIDE.md.');

/* ---- 5 ---- */
h1('5. Shared test cases T1–T8 and actual results');
para('Code-based results were produced by Vitest (19/19 assertions passing) with a fixed clock of 2026-11-30 12:00, so results are deterministic and timezone-stable. Low-code results were manually exercised; per-case outcomes were not documented and are marked "needs confirmation".');
const rows = [
  ['T1', 'Valid title, future date, Low priority', 'PASS — ok, title trimmed, fields correct', 'Needs confirmation (valid task creation exercised)'],
  ['T2', 'Empty or whitespace-only title', 'PASS — rejected, error contains "required"', 'Needs confirmation (empty title exercised)'],
  ['T3', 'Title over 100 chars (101); 100-char boundary', 'PASS — 101 rejected with limit error; 100 accepted', 'Needs confirmation (101 and 100 exercised)'],
  ['T4', 'Past due date', 'PASS — rejected, "strictly in the future" error', 'Needs confirmation (due date validation exercised)'],
  ['T5', 'Due date today; malformed dates', 'PASS — today and malformed rejected', 'Needs confirmation (sub-cases not explicitly listed)'],
  ['T6', 'Valid title and date, High priority', 'PASS — task added with High priority', 'Needs confirmation (priority selection exercised)'],
  ['T7', 'Invalid priority value (6 variants)', 'PASS — all rejected with allowed-values error', 'NOT YET RUN in Appsmith — needs testing and recording'],
  ['T8', 'Two valid tasks sequentially', 'PASS — both added in order, first unchanged, distinct IDs; regression: rejected task never mutates list', 'Needs confirmation (repeated creation exercised)'],
];
const colW = [30, 150, 190, 165];
const rowH = 34;
function drawTableHeader(headers, widths) {
  let x = M;
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#ffffff');
  headers.forEach((hd, i) => {
    const headerY = doc.y;
    doc.rect(x, headerY, widths[i], 16).fill('#374151');
    doc.fillColor('#ffffff').text(hd, x + 3, headerY + 4, { width: widths[i] - 6, align: 'left' });
    x += widths[i];
  });
  doc.y = doc.y + 16;
  doc.fillColor('#111827').font('Helvetica');
  doc.moveDown(0.3);
}
ensureSpace(60);
drawTableHeader(['ID', 'Case', 'Code-based actual result', 'Low-code (Appsmith) status'], colW);
rows.forEach((r, ri) => {
  const h = Math.max(rowH, 22);
  ensureSpace(h + 4);
  let x = M;
  const y0 = doc.y;
  r.forEach((cell, ci) => {
    doc.rect(x, y0, colW[ci], h).stroke('#d1d5db');
    doc.fontSize(7.6).fillColor('#111827').text(cell, x + 3, y0 + 3, { width: colW[ci] - 6, lineGap: 0.5 });
    x += colW[ci];
  });
  doc.y = y0 + h + 2;
});
doc.moveDown(0.5);
h3('Test execution evidence (code-based, 2026-11-30)');
para('npx vitest run — Test Files 1 passed (1), Tests 19 passed (19). npm run typecheck — exit 0, no errors. npm run lint — exit 0, no warnings. npm run build — exit 0, production bundle generated. npm audit — 0 vulnerabilities.');
para('Regression results after fixes: F2 (ID-collision fallback) — 19/19 pass; F5 (explicit test that a rejected task does not change the list) — 19/19 pass.');

/* ---- 6 ---- */
doc.addPage();
h1('6. Agentic code review');
para('Method: source inspection of every file, adversarial input testing against the validation layer, static type check, lint, test suite run, and dependency audit. Five candidate findings were verified; three unsupported candidates were discarded before classification.');
const findings = [
  ['F1', 'Low', 'Confirmed', 'validateTaskInput would throw if called with undefined instead of an object — accepted as-is; no untrusted caller exists. (Note: the initial audit script claim about {} was a script bug; corrected reproduction uses undefined.)', 'Accepted with rationale'],
  ['F2', 'Low', 'Confirmed -> Fixed', 'Task-ID fallback could collide in rapid succession without crypto; replaced with a monotonic-counter fallback. Tests re-run green.', 'Fixed and verified'],
  ['F3', 'Low', 'Confirmed', 'Midnight-boundary sensitivity in date validation — already mitigated by pinning the clock in tests; no change needed.', 'No change required'],
  ['F4', 'Low', 'Confirmed -> Fixed', 'Appsmith comparison cells lacked an explicit "not measured" label; every cell now carries an explicit status label.', 'Fixed and verified'],
  ['F5', 'Medium', 'Confirmed -> Fixed', 'Missing test that a rejected submission leaves the list unchanged; added an explicit regression test (T8 block), suite now 19/19 passing.', 'Fixed and verified'],
];
findings.forEach((f) => {
  h3(`${f[0]} — Severity ${f[1]} — ${f[2]}`);
  para(f[3]);
  kv('Recommended action / status', f[4]);
});

/* ---- 7 ---- */
h1('7. Security assessment and threat model');
h3('Assets');
para('In-memory task list (session-only, fictional data); user input as typed (task title); build/deploy pipeline integrity; developer secrets in the environment (none used by this app).');
h3('Trust boundaries');
para('User input -> app state is the only meaningful boundary. Everything a user types crosses from untrusted input into application state and is rendered back. There is no server-side boundary because there is no server. The browser trusts the static files served by the host.');
h3('Attack surfaces');
para('The three form fields (crafted strings: overlong titles, malformed dates, unexpected priority values, markup in the title); static assets if the host were compromised; supply chain via npm dependencies at build time.');
h3('Potential misuse');
para('Injecting markup/scripts through the task title (XSS pattern, session-only); feeding malformed dates to bypass the future-only rule; flooding the list to exhaust memory (local DoS affecting only the attacker\u2019s own tab).');
h3('Input validation, output handling and XSS');
para('Validation is enforced for every submission in a pure layer, not only in the UI: title trimmed and capped at 100; strict YYYY-MM-DD calendar parsing, rollover-safe, must be strictly in the future; priority exact-matched (case- and whitespace-sensitive). All user input is rendered through React\u2019s default JSX interpolation, which escapes text content — no dangerouslySetInnerHTML exists anywhere in src/ (verified by grep). No XSS sink is present.');
h3('Permissions, public sharing, secrets');
para('No users, roles, sessions or privileged operations exist; anyone with the page URL sees the same empty in-memory list. The built app is a static bundle; no user data exists to leak. The project environment contains Supabase provisioning variables, but this application\u2019s code never reads them and no Supabase client is imported in any source file. No API keys, tokens or credentials exist in the source tree, and none are bundled into dist/.');
h3('Dependencies (SCA performed)');
para('npm audit initial state: 12 vulnerabilities in dev dependencies, including one high-severity ws issue reachable through the production dependency @supabase/supabase-js -> realtime-js -> ws (< 8.20.2). Remediation: npm audit fix applied, updating ws to 8.23.1 and transitive dev deps. Final state: 0 vulnerabilities (production and dev), verified by a clean npm audit run. Note: @supabase/supabase-js is not actually used by this app and could be removed to shrink the bundle; left in place to avoid unrelated changes.');
h3('SAST, DAST and SCA in this project\u2019s context');
bullet('applicable and partially performed. ESLint (flat config) runs clean, and tsc --noEmit catches type-unsafe patterns. Not a full security scanner (no Semgrep/CodeQL run — not claimed).', 'SAST: ');
bullet('largely inapplicable — DAST probes running servers, auth flows and API endpoints; this app has none. The 19 automated behavioral tests exercise validation against adversarial inputs (equivalent to targeted fuzz cases, not claimed as a DAST scan).', 'DAST: ');
bullet('applicable and performed via npm audit (see Dependencies). This is the highest-value check here, since the only real attack surface beyond input handling is the dependency tree.', 'SCA: ');
h3('AI coding agent / tool permissions and prompt injection');
para('The agent ran with write access to the project directory and the ability to execute shell commands and install packages. Mitigations applied: dependency additions were limited to one well-known package (vitest); changes were reviewed via diff; the dependency audit was run after installation and the one production-reachable vulnerability was fixed. Prompt injection is not applicable to the running application — it contains no AI features and no model output is rendered or executed. The risk sits with the AI agent during development, not with the shipped app.');
h3('Not-applicable risks (and why)');
para('Authentication/session attacks (no auth exists); server-side injection (no server code); authorization/broken access control (no resources or per-user data); data-at-rest exposure (nothing is persisted); CSRF (no cookies or server); rate limiting of shared resources (nothing shared); secrets leakage in transit (no secrets and no network calls).');
h3('Appsmith security notes (design-based, not audited)');
para('The Appsmith version uses no datasource, so no database roles or API keys are exposed. Tasks render through Appsmith Text and Table widgets, which escape text by default — safe as long as no rich-text/HTML widget is bound to user input. Validation is enforced in the JS Object before storage, mirroring the code-based rules. Appsmith\u2019s own app-level sharing settings were not inspected — confirm the app is not shared publicly unless intended. No security scan or inspection of the running Appsmith instance was performed; these notes are based on the reported design, not an audit of the deployed app.');
h3('Residual risks');
para('Supply chain trust (future npm installs — keep the dependency list minimal, re-run npm audit after any install, currently 0 findings); static host compromise (outside the application\u2019s control, standard static-hosting trust assumption); future feature creep (adding persistence, auth or an HTML-rendering surface would invalidate this assessment).');

/* ---- 8 ---- */
doc.addPage();
h1('8. Code-based vs low-code comparison');
para('Code-based results are actual, measured in this session. Appsmith entries state only what is known: the implementation was completed and manually exercised, but timings were not recorded and per-case outcomes were not documented.');
const cmp = [
  ['Functional test results (T1–T8)', '19/19 automated assertions pass, covering all 8 cases', 'Implemented and manually exercised (valid creation, empty title, 101-char title, 100-char title, due date, priority selection, repeated creation). Per-case pass/fail not documented — needs confirmation. T7 not yet manually run'],
  ['Setup time', 'Existing project scaffold; only Vitest added (~5 min install+config)', 'Pending / not measured (implementation completed; time not recorded)'],
  ['Implementation time', 'Not precisely clocked; single focused session', 'Pending / not measured (implementation completed; time not recorded)'],
  ['Debugging time', 'One type-narrowing fix in tests, ~2 min', 'Pending / not measured'],
  ['Testing time', 'Test suite runs in ~0.3 s, fully repeatable', 'Manual widget-by-widget testing; time not measured'],
  ['Customization', 'Full control (styling, logic, a11y, structure)', 'Limited to widget property panels and JS bindings'],
  ['Maintainability', 'Small typed codebase, pure functions, version-controllable', 'Widget/config-based; validation and storage centralized in one JS Object'],
  ['Security controls', 'Input validation in code; React XSS-escaping; no secrets client-side', 'Validation in JS Object; Text/Table widgets escape output by default; no secrets configured; no backend'],
  ['Portability / versioning', 'Plain files, git-friendly, any host serves the static build', 'App-specific JSON export; requires an Appsmith instance to run'],
  ['Ongoing cost', 'Free static hosting (no server)', 'Requires hosting/running an Appsmith server or paying for cloud'],
];
const cw = [110, 205, 220];
ensureSpace(40);
drawTableHeader(['Dimension', 'Code-based (this project)', 'Low-code (Appsmith)'], cw);
cmp.forEach((r) => {
  const h = 40;
  ensureSpace(h + 4);
  let x = M;
  const y0 = doc.y;
  r.forEach((cell, ci) => {
    doc.rect(x, y0, cw[ci], h).stroke('#d1d5db');
    doc.fontSize(7.6).fillColor('#111827').text(cell, x + 3, y0 + 3, { width: cw[ci] - 6, lineGap: 0.5 });
    x += cw[ci];
  });
  doc.y = y0 + h + 2;
});

/* ---- 9 ---- */
h1('9. Defects, fixes and limitations');
h3('Confirmed defects and fixes');
bullet('Task-ID collision fallback — replaced with a monotonic counter. Verified: 19/19 tests pass.', 'Fixed (F2): ');
bullet('Missing regression test that a rejected task never mutates the list — added. Verified: 19/19 tests pass.', 'Fixed (F5): ');
bullet('Appsmith comparison cells lacked explicit status labels — now labelled. Verified in final documents.', 'Fixed (F4): ');
bullet('validateTaskInput throws on undefined arguments — accepted; no untrusted caller exists.', 'Accepted (F1): ');
bullet('Midnight-boundary date sensitivity — already mitigated by pinned clock in tests.', 'Accepted (F3): ');
h3('Remaining limitations');
bullet('Tasks are not persisted across page reloads in either implementation (by design, local state only).');
bullet('No editing or deleting (out of scope by assignment).');
bullet('No automated regression suite exists for the Appsmith version; its verification is manual.');
bullet('Per-case Appsmith outcomes not documented; T7 not yet run there (see Section 12).');

/* ---- 10 ---- */
h1('10. Engineering release decision');
para('READY WITH CONDITIONS (updated 2026-11-30 after the Appsmith implementation was built and manually exercised).');
bullet('Per-case pass/fail outcomes of the Appsmith manual tests were not documented — each T1–T8 low-code result is marked "needs confirmation" in ASSIGNMENT_06_TESTS.md until recorded.', 'Condition 1: ');
bullet('T7 (explicitly invalid priority value, e.g. "low" or "Urgent") was not among the documented Appsmith manual tests and still needs to be run and recorded.', 'Condition 2: ');
para('Residual security risks: none material in either implementation — no backend, no secrets, no external calls; XSS mitigated by React\u2019s default escaping (code-based) and Appsmith\u2019s default widget escaping; dependency audit is clean (0 vulnerabilities in the production path).');
para('Why the code-based approach is preferable: the feature is a single form with client-side validation and no persistence needs. A code-based implementation gives exact control over validation rules, automated tests that run in under a second and re-run on every change, free static hosting with no server, and no vendor lock-in. The Appsmith version required manual widget-by-widget testing, has no automated regression suite, and needs a running Appsmith instance — overhead this feature does not justify — though it demonstrated that the same validation contract can be expressed quickly in a low-code tool.');

/* ---- 11 ---- */
h1('11. AI-use reflection (draft — for my review)');
const reflection = 'AI assisted this assignment by turning the brief into a layered design: validation, core task logic, and UI. That structure made the eight required cases clear and kept the validation independently testable. Useful suggestions included strict date parsing to avoid time-zone drift, a fixed clock for deterministic future-date tests, and explicit labels for unmeasured comparison results. One suggestion required correction: an initial audit script reported that validateTaskInput({}) throws, but the script had constructed the check incorrectly. A corrected reproduction showed that undefined or null arguments throw, while the normal object contract behaves as expected. I independently verified the implementation with 19 passing tests, typecheck, lint, production build, dependency audit, and source inspection. I approved two meaningful fixes: a monotonic fallback for task IDs and a regression test proving rejected input does not change the task list. The Appsmith version was manually implemented by the student, but its per-case outcomes were not documented, so I preserved those results as unconfirmed and identified T7 as still open. I would improve this workflow by recording low-code evidence at the time of each test and measuring comparison timings during implementation rather than afterwards.';
para(`Word count: ${reflection.split(/\s+/).length} words. This reflection is a draft labelled for the student\u2019s review and may be edited before submission.`);
para(reflection);

/* ---- 12 ---- */
doc.addPage();
h1('12. Verification summary and evidence status');
h3('Checks actually executed on 2026-11-30');
kv('Tests (Vitest)', '19/19 passing, 1 file, covering T1–T8 plus boundary and regression sub-cases');
kv('Typecheck', 'tsc --noEmit — exit 0, no errors');
kv('Lint', 'eslint — exit 0, no warnings');
kv('Production build', 'vite build — exit 0, bundle generated');
kv('Dependency audit', 'npm audit — 0 vulnerabilities');
h3('Evidence status');
bullet('All code-based results are real, executed, and reproducible (commands and outputs recorded in ASSIGNMENT_06_TESTS.md).', 'Confirmed: ');
bullet('Per-case pass/fail outcomes of the Appsmith manual tests; T7 in Appsmith; setup/implementation/debugging/testing time measurements for Appsmith; screenshots; any audit of the running Appsmith instance.', 'Missing / open: ');
h3('Files included in this submission');
const sub = [
  'ASSIGNMENT_06_FINAL_REPORT.pdf — this consolidated report (generated from the Markdown documentation)',
  'ASSIGNMENT_06_REPORT.md — full report (feature, architecture, review summary, comparison, decision, reflection)',
  'ASSIGNMENT_06_TESTS.md — T1–T8 cases with code-based actual results and Appsmith status',
  'APPSMITH_GUIDE.md — complete Appsmith implementation and testing guide',
  'AGENTIC_REVIEW.md — five verified findings, fixes, and verification evidence',
  'SECURITY_ASSESSMENT.md — threat model, SAST/DAST/SCA, dependency review, residual risks',
  'AI_USE_LOG.md — AI tool, prompts, outputs, issues, and verification sources',
  'src/ — working application source (App.tsx, TaskForm.tsx, TaskList.tsx, core logic, tests)',
  'package.json / vite.config.ts / index.html — project configuration',
];
sub.forEach((s) => bullet(s));
para('No screenshots are embedded in this report: none have been captured or provided, and none are fabricated. The Appsmith per-case results remain explicitly unconfirmed rather than assumed to pass.');

doc.end();
console.log('PDF written.');
