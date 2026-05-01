# Habit Tracker

A mobile-first Progressive Web App for building daily habits. Track streaks, mark completions, and install the app to your home screen — all with zero backend dependencies. Every user account, session, and habit lives in the browser's `localStorage`.
---
## 1. Project Overview
Habit Tracker lets a user sign up, log in, and manage a personal list of daily habits. For each habit the app tracks a completion history and derives a current consecutive-day streak in real time. The entire persistence layer is `localStorage` — there is no server, no database, and no external auth service. Despite that, the app behaves like a real product: sessions survive page reloads, each user sees only their own habits, and the app can be installed and opened offline.

### Tech stack

Next.js with App Router
React
TypeScript
Tailwind CSS
localStorage for persistence
Playwright for end-to-end tests
Vitest for unit tests
React Testing Library for integration or component tests


### Routes

The app support these public routes exactly:
/            
/login
/signup
/dashboard
/ will go to a splash screen
---

## 2. Setup Instructions

### Prerequisites

- **Node.js** ≥ 18 
- **npm** ≥ 9

### Install dependencies

```bash
git clone <repo-url> habit-tracker
cd habit-tracker
npm install
```

---

## 3. Run Instructions

### Development server

```bash
npm run dev
```
Opens at `http://localhost:3000`. Hot-reload is enabled. The service worker is only active after a production build, so PWA/offline behaviour should be tested with `npm run build && npm start`.


## 4. Test Instructions

The project has three independent test layers. They can be run together or individually.

### Unit + integration tests (Vitest)

```bash
# Run all unit and integration tests once
npm test

### End-to-end tests (Playwright)

```bash
# Requires a running dev server — Playwright starts one automatically
npm run test:e2e

### Coverage report

A manual V8 coverage report can be generated without installing any extra tools:

---

## 5. Local Persistence Structure

All state is stored in the browser's `localStorage` under three fixed keys defined in `src/lib/constants.ts`.

### Keys

habit-tracker-users
habit-tracker-session
habit-tracker-habits


### Shapes

```ts
// src/types/auth.ts
type User = {
  id: string;        
  email: string;     
  password: string;  
  createdAt: string; 
};

type Session = {
  userId: string;    
  email: string;
};

// src/types/habit.ts
type Habit = {
  id: string;              
  userId: string;         
  name: string;
  description: string;
  frequency: 'daily';      
  createdAt: string;       
  completions: string[];   
};
```
---

## 6. PWA Support

The app satisfies the basic Installable PWA criteria: a valid manifest, a registered service worker, HTTPS (or localhost), and icons in two sizes.

### What works offline

After one successful online visit the user can open any of the four routes offline and the app shell will render. Because `localStorage` is a browser API that works regardless of connectivity, all habit data is also readable offline. Creating or editing habits offline works too — changes are written directly to `localStorage` and do not need to be synced anywhere.

---

## 7. Trade-offs and Limitations

### No real authentication boundary

The "session" is just a JSON object in `localStorage`. Any script that can write to `localStorage` can impersonate any user. The protection offered is UI-level only.

### Data is device-local

There is no sync. Habits created on one device are not visible on another. Clearing the browser's site data (or uninstalling the app) permanently deletes all accounts and habits.

### Only daily frequency is implemented

The `frequency` field on `Habit` accepts the literal `'daily'` only. The habit form renders the select as disabled with "Daily" pre-selected. Weekly or custom schedules would require changes to the `completions` model and streak algorithm.

## 8. Test File Map

Each test file targets a specific layer of the application. The table below lists every required file, the describe block it uses, the individual test titles inside it, and the behaviour each test verifies.
---

### `tests/unit/slug.test.ts`

**Module under test:** `src/lib/slug.ts` → `getHabitSlug(name)`

**Purpose:** Verify that habit names are converted into stable, URL-safe slugs. Slugs are used as `data-testid` suffixes on every habit card, so correctness here is load-bearing for every other test that targets a specific habit.

---

### `tests/unit/validators.test.ts`

**Module under test:** `src/lib/validators.ts` → `validateHabitName(name)`

**Purpose:** Verify the validation rules that guard the habit creation and edit forms. The validator is the single source of truth for what constitutes a legal habit name.

---

### `tests/unit/streaks.test.ts`

**Module under test:** `src/lib/habits.ts` → `toggleHabitCompletion(habit, date)`

**Purpose:** Verify the immutability contract and correctness of the completion-toggle function. This is tested at the unit level because it is a pure function with no side effects.

---

### `tests/unit/habits.test.ts`

**Module under test:** `src/lib/streaks.ts` → `calculateCurrentStreak(completions, today?)`

**Purpose:** Verify the streak algorithm against the full set of edge cases defined in the specification.

---

### `tests/integration/auth-flow.test.tsx`

**Components under test:** `SignupForm`, `LoginForm` (rendered into a jsdom environment with `localStorage` shimmed)

**Purpose:** Verify that the auth UI components correctly wire to the `src/lib/auth.ts` functions and produce the expected side effects in `localStorage` and the router.

---

### `tests/integration/habit-form.test.tsx`

**Components under test:** `HabitForm`, `HabitCard`, `HabitList` (rendered individually or composed, with `localStorage` shimmed)

**Purpose:** Verify that the habit management UI behaves correctly in isolation from routing and the dashboard page. Tests cover the full create–edit–delete–complete lifecycle at the component level.

---

### `tests/e2e/app.spec.ts`

**System under test:** The full running Next.js application in a real Chromium browser, with `localStorage` cleared before each test.

**Purpose:** Verify end-to-end user journeys from the browser's perspective — routing, persistence across reloads, multi-user isolation, and offline behaviour.


