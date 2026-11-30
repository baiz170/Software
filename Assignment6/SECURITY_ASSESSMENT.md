# Assignment 06 — Security Assessment

Application: Student Task Tracker (code-based implementation)
Date: 2026-11-30
Scope: source inspection and safe runtime checks on this application only. No third-party systems were scanned.

## Threat model

### Assets
- In-memory task list (session-only, fictional data) — minimal sensitivity; exposure would leak nothing real.
- User input as typed (task title) — relevant only for XSS if rendering were unsafe.
- Build/deploy pipeline integrity — tampering here could ship modified code.
- Developer secrets in the environment (none used by this app).

### Trust boundaries
- **User input → app state:** the only meaningful boundary. Everything a user types (title, date string, priority value) crosses from untrusted input into application state and is rendered back to the screen.
- **Browser → hosted static files:** users must trust the host serving the JS bundle; there is no server-side boundary because there is no server.
- There is no boundary between app and database/API — none exist.

### Attack surfaces
- The three form fields (crafted strings: overlong titles, malformed dates, unexpected priority values, markup in the title).
- Static assets (index.html, JS/CSS bundles) if the host were compromised — outside this app's control.
- Supply chain: npm dependencies pulled at build time.

### Potential misuse
- Injecting markup/scripts through the task title (classic stored XSS pattern, in this case only "stored" in memory and rendered back in the same session).
- Feeding malformed dates to bypass the "future only" rule.
- Flooding the list with thousands of tasks to exhaust memory (a local DoS affecting only the attacker's own browser tab).

## Input validation

Implemented in a pure validation layer (`src/core/validation.ts`), enforced for every submission, not only at the UI:
- Title: trimmed, required, 1–100 chars (checked on the trimmed value, so whitespace padding cannot smuggle a 101-char title).
- Due date: strict `YYYY-MM-DD` regex, rollover-safe calendar check (rejects e.g. 2026-02-30), must be strictly in the future (tomorrow or later).
- Priority: exact match against `Low | Medium | High`; case-sensitive and whitespace-sensitive, so `low`, `MEDIUM`, and `"Medium "` are all rejected.

Verified by the automated suite (19/19 passing, including adversarial cases in T2/T3/T5/T7).

## Output handling and XSS

- All user input is rendered through React's default JSX interpolation, which escapes text content — no `dangerouslySetInnerHTML` exists anywhere in `src/` (verified by grep during the review).
- No URL schemes (`href`) are constructed from user input.
- Conclusion: no XSS sink present. Residual risk: only if a future change introduced an HTML-rendering widget.

## Permissions

Not applicable: the app has no users, roles, sessions, or privileged operations. Anyone with the page URL sees the same empty in-memory list.

## Public sharing

The built app is a static bundle; if hosted publicly, any visitor gets a copy of the same code. No user data exists to share or leak. Nothing in the bundle embeds secrets (verified: no environment variables are referenced in `src/`).

## Secrets

- The project's `.env` contains Supabase provisioning variables, but this application's code never reads them (no Supabase client is imported in any source file — verified by grep).
- No API keys, tokens, or credentials exist in the source tree.
- No secrets are bundled into `dist/` by this application's code.

## Dependencies

SCA was actually performed in this session:
- `npm audit` initial state: 12 vulnerabilities across dev dependencies, including one high-severity issue reachable through the production dependency `@supabase/supabase-js` → `realtime-js` → `ws` (< 8.20.2, uninitialized memory disclosure and memory-exhaustion DoS).
- Remediation: `npm audit fix` applied, updating `ws` to 8.23.1 and transitive dev deps (`brace-expansion`, `glob`/`minimatch`).
- Final state: **0 vulnerabilities** (production and dev), verified by a clean `npm audit` run.
- Note: `@supabase/supabase-js` is not actually used by this app and could be removed entirely to shrink the bundle and attack surface; left in place to avoid unrelated changes.

## SAST, DAST, and SCA in this project's context

- **SAST (Static Application Security Testing):** applicable and partially performed. ESLint (flat config) runs clean, and `tsc --noEmit` catches type-unsafe patterns that could become bugs (e.g. untyped `any` keys). Not a full security scanner (no Semgrep/CodeQL run — not claimed). For this codebase, SAST's realistic value is catching unsafe DOM patterns; there are none.
- **DAST (Dynamic Application Security Testing):** largely inapplicable — DAST probes running servers, auth flows, and API endpoints; this app has none. The "dynamic" checks actually performed are the 19 automated behavioral tests, which exercise the validation logic against adversarial inputs (equivalent to targeted fuzz cases, not a DAST scan — not claimed as one).
- **SCA (Software Composition Analysis):** applicable and performed via `npm audit` (see Dependencies above). This is the highest-value check here, since the only real attack surface beyond input handling is the dependency tree.

## AI coding agent / tool permissions

- The agent ran with write access to the project directory and the ability to execute shell commands and install packages. Risk in this workflow: an agent could introduce malicious or vulnerable dependencies, or execute harmful commands.
- Mitigations applied here: dependency additions were limited to one well-known package (`vitest`) from the public npm registry; changes were reviewed via diff before use; the dependency audit was run after installation and the one production-reachable vulnerability was fixed.
- Residual risk: trust in the npm registry and in the agent's suggested code. For this project, the blast radius is limited to a static, data-less UI.

## Prompt injection exposure

Not applicable to the running application: it contains no AI features, no language-model calls, and no text from any model is rendered or executed. The prompt-injection risk in this workflow sits with the AI agent during development (untrusted content in tool results), not with the shipped app.

## Explicitly not-applicable risks (and why)

- **Authentication/session attacks** (credential stuffing, JWT theft, session fixation): no auth exists.
- **Server-side injection** (SQL, command, template): no server code exists.
- **Authorization/broken access control:** no resources, no roles, no per-user data.
- **Data-at-rest exposure:** nothing is persisted; state dies with the page.
- **CSRF:** no cookies, no cross-site state changes, no server to receive forged requests.
- **Rate limiting / abuse of shared resources:** nothing shared; abuse affects only the attacker's own tab.
- **Secrets leakage in transit:** no secrets exist and no network calls are made.

## Residual risks

1. **Supply chain trust:** future `npm install` of a compromised package would run at build time. Mitigation: keep the dependency list minimal; re-run `npm audit` after any install (currently 0 findings).
2. **Static host compromise:** if the hosting platform served modified bundles, client-side code could be replaced. Outside the application's control; standard static-hosting trust assumption.
3. **Future feature creep:** adding persistence, auth, or an HTML-rendering surface would invalidate this assessment and require a new review.

## Low-code (Appsmith) implementation — security notes

An Appsmith version was implemented and manually exercised on 2026-11-30. Based on the reported configuration (`TaskTitle` input, `DueDate` date picker, `Priority` dropdown, Add Task button, `ResultText` feedback, `TaskTable` listing tasks; validation and task storage in a local JS Object; no backend or database):

- **Input validation:** enforced in the JS Object before a task is stored, mirroring the code-based rules (title required/trimmed/1–100, future-only date, exact Low/Medium/High). The checklist in `APPSMITH_GUIDE.md` section 8 should be confirmed against the actual app.
- **Output handling / XSS:** tasks render through Appsmith Text and Table widgets, which escape text by default. Safe as long as no rich-text/HTML widget is bound to user input — confirm none is.
- **Permissions:** no datasource is configured, so no database roles or API keys are exposed through the app. Appsmith's own app-level sharing settings (private vs. public view) are set in the platform and were not inspected — confirm the app is not shared publicly unless intended.
- **Secrets:** none reported in the app (no datasources, no API calls). Confirm no credentials were pasted into widget bindings or the JS Object.
- **Dependencies / platform:** dependency risk shifts from the npm tree to the Appsmith platform itself; patching is the platform operator's responsibility (self-hosted instance operator, or Appsmith cloud).
- **Not verified:** no security scan or inspection of the running Appsmith instance was performed. The notes above are based on the reported design, not an audit of the deployed app.
