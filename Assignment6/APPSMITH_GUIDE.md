# Appsmith Implementation Guide — Student Task Tracker

This guide recreates the exact same feature (task creation with validation) in Appsmith, matching the feature contract and test cases T1–T8. Nothing in this guide has been built or executed in Appsmith yet — follow it step by step and record actual results in `ASSIGNMENT_06_TESTS.md`.

Prerequisite: a running Appsmith instance (self-hosted or cloud) with a new application created.

---

## 1. Widget list

| Widget | Name | Purpose |
|---|---|---|
| Text | `TitleText` | Page heading "Student Task Tracker" |
| Input | `TitleInput` | Task title text field |
| DatePicker | `DueDatePicker` | Due date selection |
| Select | `PrioritySelect` | Priority dropdown (Low / Medium / High) |
| Button | `AddTaskButton` | Submits the form |
| Text | `SuccessText` | Success message |
| Text | `ErrorText` | Validation error summary |
| List (or Table) | `TaskList` | Displays created tasks |

Layout: arrange in a single column for narrow canvases; use a two-column container for desktop widths (form on the left, list on the right), mirroring the code-based layout.

## 2. Widget configuration

- `TitleInput`
  - Data type: String. Required: ON. Max characters: 100 (set `maxCharacters` in the input's properties so the browser blocks longer entries, with validation as a second layer).
- `DueDatePicker`
  - Date format: `YYYY-MM-DD`. Enable "Shortcuts" off; set Min date dynamically to tomorrow: `{{ moment().add(1, 'day').format('YYYY-MM-DD') }}` (or Appsmith's equivalent current-moment binding). Required: ON.
- `PrioritySelect`
  - Options (label and value identical, lowercase distinct from uppercase — keep values exact): `Low`, `Medium`, `High`.
  - Default option: empty (placeholder "Select priority…"). Required: ON.
- `AddTaskButton`
  - Disable until all three widgets have values: `{{ TitleInput.text && DueDatePicker.selectedDate && PrioritySelect.selectedOptionValue ? '' : 'disabled' }}` (or use the Visible/Disabled binding with the same condition).

## 3. Input validation

Appsmith validations are set per widget, but the authoritative check should live in one place so all eight test cases are enforced identically:

1. **Title:** required, trimmed length 1–100. Widget-level: Required ON, max 100 chars. Binding-level check (in the click handler) as defense in depth:
   - `TitleInput.text.trim().length === 0` → error "Task title is required."
   - `TitleInput.text.trim().length > 100` → error "Task title must be 100 characters or fewer."
2. **Due date:** required and strictly in the future. Compare dates, not strings:
   - `DueDatePicker.selectedDate` must parse; then check `new Date(DueDatePicker.selectedDate) > new Date()` — note this is "later than now", so today-with-a-later-time would pass; to match the contract exactly ("tomorrow or later"), compare against the start of tomorrow:
   - `const today = new Date(); today.setHours(0,0,0,0); const due = new Date(DueDatePicker.selectedDate); due.setHours(0,0,0,0); due > today` — only dates after today's midnight are valid.
3. **Priority:** must be exactly one of the three values: `['Low','Medium','High'].includes(PrioritySelect.selectedOptionValue)`.

## 4. Workflow (click handler on `AddTaskButton`)

Use a JS Object (e.g. `createTask`) and bind it to the button's onClick. Recommended logic:

```javascript
// JS Object: createTask
export default {
  run() {
    // clear previous messages
    storeValue('successMsg', '');
    storeValue('errorMsg', '');

    const title = TitleInput.text.trim();
    const errors = [];

    if (title.length === 0) errors.push('Task title is required.');
    if (title.length > 100) errors.push('Task title must be 100 characters or fewer.');

    const today = new Date(); today.setHours(0,0,0,0);
    const due = DueDatePicker.selectedDate ? new Date(DueDatePicker.selectedDate) : null;
    if (!due || isNaN(due.getTime())) {
      errors.push('Due date is required.');
    } else {
      due.setHours(0,0,0,0);
      if (due <= today) errors.push('Due date must be strictly in the future (tomorrow or later).');
    }

    const priority = PrioritySelect.selectedOptionValue;
    if (!['Low','Medium','High'].includes(priority)) {
      errors.push('Priority must be exactly Low, Medium or High.');
    }

    if (errors.length > 0) {
      storeValue('errorMsg', errors.join(' '));
      return;               // no task added
    }

    const newTask = {
      id: Date.now(),       // simple unique id for the list key
      title: title,
      dueDate: due.toISOString().slice(0,10),
      priority: priority,
    };
    const existing = appsmith.store.tasks || [];
    storeValue('tasks', [...existing, newTask]);

    storeValue('successMsg', 'Task "' + title + '" added.');
    TitleInput.setText('');   // optional: clear the form
    PrioritySelect.setSelectedOption('');
  }
}
```

Bind widgets:
- `SuccessText` text: `{{ appsmith.store.successMsg }}`
- `ErrorText` text: `{{ appsmith.store.errorMsg }}` (style it red)
- `TaskList` data: `{{ appsmith.store.tasks || [] }}`

## 5. Core logic / expressions summary

- Trim before checking length: `TitleInput.text.trim()`.
- Date comparison must be date-to-date (both at midnight) to enforce "tomorrow or later", matching the code-based implementation.
- Priority check uses the exact string values — no case folding, so `"low"` and `"MEDIUM"` are rejected, matching T7.
- Tasks are kept in Appsmith store (in-memory per session), mirroring the code-based app's local state.

## 6. Expected results for T1–T8

> **Implementation status (2026-11-30):** built and manually exercised. Manual tests performed: valid task creation (T1), empty title (T2), 101-char title and exactly-100-char title (T3), due date validation (T4/T5), priority selection (T6), repeated task creation (T8). Per-case pass/fail outcomes were not documented, so each result below is **needs confirmation** until recorded. T7 (explicitly invalid priority value) was not among the documented manual tests and still needs to be run.

| Case | Input | Expected result in Appsmith | Status |
|---|---|---|---|
| T1 | Valid title, future date, Low | Task appears in list with Low priority; success message shown | Needs confirmation (manually exercised: valid task creation) |
| T2 | Empty or whitespace-only title | Error "Task title is required."; no task added | Needs confirmation (manually exercised: empty title) |
| T3 | 101-character title | Error about 100-char limit; no task added. 100-char title is accepted | Needs confirmation (manually exercised: 101-char and 100-char title) |
| T4 | Past due date | Error "Due date must be strictly in the future"; no task added | Needs confirmation (manually exercised: due date validation) |
| T5 | Today's date (or malformed) | Same future-date error; malformed input also rejected | Needs confirmation (today's-date and malformed sub-cases not explicitly listed) |
| T6 | Valid title and date, High | Task added with priority High | Needs confirmation (manually exercised: priority selection) |
| T7 | Priority not exactly Low/Medium/High (e.g. "Urgent", "low", trailing space) | Error naming allowed values; no task added | **Not yet run** — needs testing and recording |
| T8 | Two valid tasks in sequence | Both appear in order; first task's fields unchanged | Needs confirmation (manually exercised: repeated task creation) |

## 7. Test instructions

1. Deploy the app in Appsmith and open it in a fresh tab.
2. For each case T1–T8: enter the inputs listed above, click "Add task", and observe the list and messages.
3. Record the actual observed result next to each case in `ASSIGNMENT_06_TESTS.md` under "Low-code result", including the date tested and any deviation from the expected result.

## 8. Security inspection checklist

- [ ] No API keys, tokens, or secrets pasted into widget bindings or JS objects.
- [ ] No external API calls configured that the feature doesn't need (none are required).
- [ ] Appsmith app access is restricted (not "public view" unless intended) if the instance is shared.
- [ ] All user input goes through the same validation before being rendered — do not render raw input as HTML anywhere (use Text widgets, which escape by default; avoid any rich-text/HTML widget bound to user input).
- [ ] JS objects contain no inline credentials or personal data.
- [ ] Task list shows fictional data only during development/testing.
- [ ] If a datasource is ever added (e.g. a database for persistence), configure read/write permissions deliberately rather than leaving defaults open.

## 9. Known limitations

- Tasks are stored in Appsmith's store / local JS Object, which is session-scoped; nothing persists across reloads unless a datasource is added (out of scope). No backend or database is used.
- No editing or deleting — matching the code-based scope.
- Widget-level validation (max characters, required flags) and the JS-Object validation are intentionally duplicated as defense in depth; if you change a rule, update both places.
- Tested with the widget set described in section 1 (`TaskTitle`, `DueDate`, `Priority`, Add Task button, `ResultText`, `TaskTable`); if your widget names differ, adjust the bindings and JS Object accordingly.
- Manual testing was performed on 2026-11-30 (valid creation, empty title, 101/100-char titles, due date, priority selection, repeated creation), but per-case outcomes were not documented; T7 was not run. Record results in `ASSIGNMENT_06_TESTS.md`.
