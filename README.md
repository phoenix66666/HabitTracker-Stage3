# Habit Tracker

A mobile-first Progressive Web App for building daily habits. Track streaks, mark completions, and install the app to your home screen — all with zero backend dependencies. Every user account, session, and habit lives in the browser's `localStorage`.

---


## 1. Project Overview

Habit Tracker lets a user sign up, log in, and manage a personal list of daily habits. For each habit the app tracks a completion history and derives a current consecutive-day streak in real time. The entire persistence layer is `localStorage` — there is no server, no database, and no external auth service. Despite that, the app behaves like a real product: sessions survive page reloads, each user sees only their own habits, and the app can be installed and opened offline.

### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI | React 18, TypeScript, Tailwind CSS |
| Persistence | `localStorage` (browser) |
| Unit / integration tests | Vitest + React Testing Library |
| End-to-end tests | Playwright |
| PWA | Web App Manifest + Service Worker |

### Routes

| Route | Behaviour |
|---|---|
| `/` | Splash screen (800 – 2000 ms), then redirects to `/dashboard` or `/login` depending on session state |
| `/signup` | Registration form; on success writes user + session to `localStorage` and navigates to `/dashboard` |
| `/login` | Login form; on success writes session and navigates to `/dashboard` |
| `/dashboard` | Protected; redirects to `/login` if no session; otherwise shows the current user's habits |

---

## 2. Setup Instructions

### Prerequisites

- **Node.js** ≥ 18 (the project was developed against Node 22)
- **npm** ≥ 9

### Install dependencies

```bash
git clone <repo-url> habit-tracker
cd habit-tracker
npm install
```

### Install Playwright browsers (required for E2E tests only)

```bash
npx playwright install chromium
```

### TypeScript path alias

The codebase uses `@/` as an alias for `src/`. This is configured in both `tsconfig.json` and `vitest.config.ts` and requires no extra steps after `npm install`.

---

## 3. Run Instructions

### Development server

```bash
npm run dev
```

Opens at `http://localhost:3000`. Hot-reload is enabled. The service worker is only active after a production build, so PWA/offline behaviour should be tested with `npm run build && npm start`.

### Production build + server

```bash
npm run build
npm start
```

Use this when you need to test the service worker, offline caching, or the install prompt.

### Lint

```bash
npm run lint
```

---

## 4. Test Instructions

The project has three independent test layers. They can be run together or individually.

### Unit + integration tests (Vitest)

```bash
# Run all unit and integration tests once
npm test

# Watch mode — re-runs on file save
npm run test:watch
```

Vitest runs inside a `jsdom` environment. `localStorage` is shimmed globally in `tests/setup.ts`. `next/navigation` is mocked so components can call `useRouter` without a live Next.js instance.

### End-to-end tests (Playwright)

```bash
# Requires a running dev server — Playwright starts one automatically
npm run test:e2e

# Interactive UI mode
npm run test:e2e:ui
```

Playwright launches a real Chromium browser against `http://localhost:3000`. Each test clears `localStorage` before it runs to guarantee a clean state. If the dev server is already running the existing process is reused; otherwise Playwright spawns one.

### Coverage report

A manual V8 coverage report can be generated without installing any extra tools:

```bash
# 1. Collect coverage while running the exercise runner
mkdir -p /tmp/v8cov
NODE_V8_COVERAGE=/tmp/v8cov tsx coverage/runner.ts

# 2. Print the summary table to the terminal
tsx coverage/reporter.ts

# 3. Generate a full annotated HTML report
tsx coverage/html-reporter.ts
# → writes coverage-report.html
```

The three scripts in `coverage/` are self-contained TypeScript files that use `tsx` (bundled with the project's dev dependencies). They do not depend on `vitest --coverage` or `c8`.

Minimum threshold: **80% line coverage** for every file inside `src/lib/`. All seven files currently achieve 100%.

---

## 5. Local Persistence Structure

All state is stored in the browser's `localStorage` under three fixed keys defined in `src/lib/constants.ts`.

### Keys

| Key | Type | Description |
|---|---|---|
| `habit-tracker-users` | `User[]` | All registered accounts |
| `habit-tracker-session` | `Session \| null` | The currently logged-in session, or `null` |
| `habit-tracker-habits` | `Habit[]` | Every habit across all users |

### Shapes

```ts
// src/types/auth.ts
type User = {
  id: string;        // e.g. "1719481234567-abc1234"
  email: string;     // normalised to lowercase on write
  password: string;  // stored in plain text (see trade-offs)
  createdAt: string; // ISO 8601 timestamp
};

type Session = {
  userId: string;    // references User.id
  email: string;
};

// src/types/habit.ts
type Habit = {
  id: string;              // unique, time-based
  userId: string;          // references User.id — scopes the habit to its owner
  name: string;
  description: string;
  frequency: 'daily';      // only daily is implemented
  createdAt: string;       // ISO 8601 timestamp
  completions: string[];   // unique YYYY-MM-DD dates, e.g. ["2024-06-14","2024-06-15"]
};
```

### How reads and writes work

All access goes through `src/lib/storage.ts`, which wraps every `localStorage` 

---

## 6. PWA Support

The app satisfies the basic Installable PWA criteria: a valid manifest, a registered service worker, HTTPS (or localhost), and icons in two sizes.

### Web App Manifest (`public/manifest.json`)

Tells the browser how to present the app when installed:

| Field | Value |
|---|---|
| `name` | Habit Tracker |
| `short_name` | Habits |
| `start_url` | `/` |
| `display` | `standalone` (hides browser chrome when launched from home screen) |
| `background_color` | `#fefaf4` (matches the splash background so there is no flash) |
| `theme_color` | `#1e5040` (forest green; applied to the status bar on mobile) |
| `icons` | 192 × 192 and 512 × 512 PNG icons |

### Service Worker (`public/sw.js`)

The service worker is registered client-side by `src/app/components/shared/ServiceWorkerRegistrar.tsx`, which is mounted unconditionally in the root layout. Registration is deferred to a `useEffect` so it never runs during SSR.

The worker uses a **network-first, cache-fallback** strategy:

1. **Install** — on first activation, the worker pre-caches the app shell: the four HTML routes (`/`, `/login`, `/signup`, `/dashboard`), the manifest, and both icons. `skipWaiting()` is called immediately so the new worker takes control without waiting for tabs to close.

2. **Activate** — deletes any caches whose name does not match the current `CACHE_NAME` (`habit-tracker-v1`), then calls `clients.claim()` so the worker controls all open tabs straight away.

3. **Fetch** — for every GET request the worker tries the network first. If the network succeeds and returns a 200, the response is cloned and written back into the cache (keeping it warm). If the network fails, the worker serves the cached copy. If there is no cached copy and the request is a navigation (HTML page), it falls back to the cached `/` root so the app renders rather than showing a browser error page.

### Versioning

The cache is named `habit-tracker-v1`. To force all clients to pick up new assets, increment the version string in `sw.js`. The activate handler will then delete the old cache automatically.

### What works offline

After one successful online visit the user can open any of the four routes offline and the app shell will render. Because `localStorage` is a browser API that works regardless of connectivity, all habit data is also readable offline. Creating or editing habits offline works too — changes are written directly to `localStorage` and do not need to be synced anywhere.

---

## 7. Trade-offs and Limitations

### Passwords stored in plain text

`localStorage` is readable by any JavaScript on the same origin. There is no hashing or salting. This is an intentional simplification for a front-end-only project — in a production system passwords would be hashed server-side (bcrypt, Argon2, etc.) and never stored in the browser.

### No real authentication boundary

The "session" is just a JSON object in `localStorage`. Any script that can write to `localStorage` can impersonate any user. The protection offered is UI-level only: the `ProtectedRoute` component checks for a session object before rendering the dashboard and redirects to `/login` if it is absent.

### Data is device-local

There is no sync. Habits created on one device are not visible on another. Clearing the browser's site data (or uninstalling the app) permanently deletes all accounts and habits.

### Only daily frequency is implemented

The `frequency` field on `Habit` accepts the literal `'daily'` only. The habit form renders the select as disabled with "Daily" pre-selected. Weekly or custom schedules would require changes to the `completions` model and streak algorithm.


---

## 8. Test File Map

Each test file targets a specific layer of the application. The table below lists every required file, the describe block it uses, the individual test titles inside it, and the behaviour each test verifies.

---

### `tests/unit/slug.test.ts`

**Module under test:** `src/lib/slug.ts` → `getHabitSlug(name)`

**Purpose:** Verify that habit names are converted into stable, URL-safe slugs. Slugs are used as `data-testid` suffixes on every habit card, so correctness here is load-bearing for every other test that targets a specific habit.

| Test title | What it verifies |
|---|---|
| `returns lowercase hyphenated slug for a basic habit name` | Spaces become hyphens; uppercase is lowercased; digits are kept; the result is deterministic for the same input |
| `trims outer spaces and collapses repeated internal spaces` | Leading/trailing whitespace is stripped; runs of internal spaces collapse to a single hyphen |
| `removes non alphanumeric characters except hyphens` | Special characters (`!`, `&`, `()`) are removed; existing hyphens survive; consecutive hyphens produced by removal are collapsed to one |

---

### `tests/unit/validators.test.ts`

**Module under test:** `src/lib/validators.ts` → `validateHabitName(name)`

**Purpose:** Verify the validation rules that guard the habit creation and edit forms. The validator is the single source of truth for what constitutes a legal habit name.

| Test title | What it verifies |
|---|---|
| `returns an error when habit name is empty` | Both an empty string and a whitespace-only string are rejected with the message `"Habit name is required"` |
| `returns an error when habit name exceeds 60 characters` | A name of 61 characters is rejected with the message `"Habit name must be 60 characters or fewer"` |
| `returns a trimmed value when habit name is valid` | A valid name is returned with leading/trailing whitespace stripped; `error` is `null`; `valid` is `true`; the boundary value of exactly 60 characters passes |

---

### `tests/unit/streaks.test.ts`

**Module under test:** `src/lib/habits.ts` → `toggleHabitCompletion(habit, date)`

**Purpose:** Verify the immutability contract and correctness of the completion-toggle function. This is tested at the unit level because it is a pure function with no side effects.

| Test title | What it verifies |
|---|---|
| `adds a completion date when the date is not present` | Calling toggle with a date that is not in `completions` adds it; the returned array has length 1 |
| `removes a completion date when the date already exists` | Calling toggle with a date that is already in `completions` removes it; other dates in the array are preserved |
| `does not mutate the original habit object` | The input habit's `completions` array is unchanged after the call; the function is purely functional |
| `does not return duplicate completion dates` | Toggling a date that appears more than once in the source array still removes it cleanly; adding a new date never produces duplicates |

---

### `tests/unit/habits.test.ts`

**Module under test:** `src/lib/streaks.ts` → `calculateCurrentStreak(completions, today?)`

**Purpose:** Verify the streak algorithm against the full set of edge cases defined in the specification.

| Test title | What it verifies |
|---|---|
| `returns 0 for empty completions` | No completions → streak is 0 |
| `returns 1 when only today is completed` | A single entry for today → streak is 1 |
| `returns 0 when today is not completed` | Only yesterday completed → streak is 0 because the chain must include today |
| `returns 2 for today and yesterday` | Two consecutive days ending today → streak is 2 |
| `returns 1 when today and two days ago are completed but yesterday is not` | A gap in the middle resets the streak; only the unbroken tail from today counts |
| `deduplicates completion dates before calculating` | Duplicate entries for the same date are counted once |
| `calculates a long streak correctly` | Six consecutive days produce a streak of 6 |

---

### `tests/integration/auth-flow.test.tsx`

**Components under test:** `SignupForm`, `LoginForm` (rendered into a jsdom environment with `localStorage` shimmed)

**Purpose:** Verify that the auth UI components correctly wire to the `src/lib/auth.ts` functions and produce the expected side effects in `localStorage` and the router.

| Test title | What it verifies |
|---|---|
| `submits the signup form and creates a session` | Filling the email and password fields and clicking submit causes a `Session` to appear in `localStorage` under `habit-tracker-session`, and `router.push` is called with `/dashboard` |
| `shows an error for duplicate signup email` | Attempting to register with an email that already exists renders an alert with the text `"User already exists"` |
| `submits the login form and stores the active session` | After a user exists, filling the login form and submitting writes a `Session` to `localStorage` and navigates to `/dashboard` |
| `shows an error for invalid login credentials` | Submitting with an unrecognised email/password renders an alert with `"Invalid email or password"` |

---

### `tests/integration/habit-form.test.tsx`

**Components under test:** `HabitForm`, `HabitCard`, `HabitList` (rendered individually or composed, with `localStorage` shimmed)

**Purpose:** Verify that the habit management UI behaves correctly in isolation from routing and the dashboard page. Tests cover the full create–edit–delete–complete lifecycle at the component level.

| Test title | What it verifies |
|---|---|
| `shows a validation error when habit name is empty` | Submitting the form with an empty name field renders an error alert and does not call `onSubmit` |
| `creates a new habit and renders it in the list` | Filling the form with a valid name and submitting calls `onSubmit` with the correct values; re-rendering `HabitList` with the new habit makes the card appear in the DOM with the correct `data-testid` |
| `edits an existing habit and preserves immutable fields` | Clicking the edit button on a card, changing the name, and saving calls `onEdit` with the new name; the original habit object's `id`, `userId`, `createdAt`, and `completions` are not mutated |
| `deletes a habit only after explicit confirmation` | Clicking the delete button shows a confirmation prompt without calling `onDelete`; clicking the confirm button then calls `onDelete` with the correct habit ID |
| `toggles completion and updates the streak display` | Clicking the complete button calls `onToggleComplete`; re-rendering with the updated habit (completions now includes today) changes the streak display from `"0 days streak"` to `"1 day streak"` |

---

### `tests/e2e/app.spec.ts`

**System under test:** The full running Next.js application in a real Chromium browser, with `localStorage` cleared before each test.

**Purpose:** Verify end-to-end user journeys from the browser's perspective — routing, persistence across reloads, multi-user isolation, and offline behaviour.

| Test title | What it verifies |
|---|---|
| `shows the splash screen and redirects unauthenticated users to /login` | Navigating to `/` renders the element with `data-testid="splash-screen"`; after the splash delay the browser lands on `/login` |
| `redirects authenticated users from / to /dashboard` | After signing up, navigating to `/` skips `/login` and goes directly to `/dashboard` |
| `prevents unauthenticated access to /dashboard` | Navigating directly to `/dashboard` without a session redirects to `/login` |
| `signs up a new user and lands on the dashboard` | Completing the signup form lands on `/dashboard`, which shows `data-testid="dashboard-page"` and `data-testid="empty-state"` |
| `logs in an existing user and loads only that user's habits` | Two users sign up; each sees only their own habits; after logging out and back in as user 1, only user 1's habit card is visible |
| `creates a habit from the dashboard` | Clicking the create button, filling the form, and saving makes a habit card with the correct slug-based `data-testid` appear |
| `completes a habit for today and updates the streak` | Clicking the complete toggle on a habit changes the streak display from `"0 days streak"` to `"1 day streak"` within the same page without a reload |
| `persists session and habits after page reload` | After creating a habit and reloading the page, the dashboard still shows the habit card — confirming that both session and habits survive a full browser reload via `localStorage` |
| `logs out and redirects to /login` | Clicking the logout button navigates to `/login`; a subsequent direct navigation to `/dashboard` redirects back to `/login`, confirming the session was cleared |
| `loads the cached app shell when offline after the app has been loaded once` | After a successful online visit, the browser is taken offline; reloading the page still produces a non-empty document body rather than a browser error page, confirming the service worker served the cached shell |
