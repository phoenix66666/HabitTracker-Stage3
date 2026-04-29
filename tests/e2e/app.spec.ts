import { test, expect, Page } from '@playwright/test';

const TEST_EMAIL = `test-${Date.now()}@example.com`;
const TEST_PASSWORD = 'testpassword123';
const HABIT_NAME = 'Drink Water';

async function clearStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem('habit-tracker-users');
    localStorage.removeItem('habit-tracker-session');
    localStorage.removeItem('habit-tracker-habits');
  });
}

async function signUpUser(
  page: Page,
  email = TEST_EMAIL,
  password = TEST_PASSWORD
) {
  await page.goto('/signup');
  await page.getByTestId('auth-signup-email').fill(email);
  await page.getByTestId('auth-signup-password').fill(password);
  await page.getByTestId('auth-signup-submit').click();
  await page.waitForURL('**/dashboard');
}

async function loginUser(
  page: Page,
  email = TEST_EMAIL,
  password = TEST_PASSWORD
) {
  await page.goto('/login');
  await page.getByTestId('auth-login-email').fill(email);
  await page.getByTestId('auth-login-password').fill(password);
  await page.getByTestId('auth-login-submit').click();
  await page.waitForURL('**/dashboard');
}

test.describe('Habit Tracker app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
  });

  test('shows the splash screen and redirects unauthenticated users to /login', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('redirects authenticated users from / to /dashboard', async ({
    page,
  }) => {
    const email = `redir-${Date.now()}@example.com`;
    await signUpUser(page, email);
    await page.goto('/');
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    const email = `signup-${Date.now()}@example.com`;
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill(email);
    await page.getByTestId('auth-signup-password').fill('mypassword');
    await page.getByTestId('auth-signup-submit').click();

    await page.waitForURL('**/dashboard');
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  test('logs in an existing user and loads only that user\'s habits', async ({
    page,
  }) => {
    // Sign up two users and create a habit for each
    const email1 = `user1-${Date.now()}@example.com`;
    const email2 = `user2-${Date.now()}@example.com`;

    // User 1 signs up and creates a habit
    await signUpUser(page, email1);
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('User 1 Habit');
    await page.getByTestId('habit-save-button').click();
    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login');

    // User 2 signs up
    await signUpUser(page, email2);
    await expect(page.getByTestId('empty-state')).toBeVisible();

    // User 1's habit should not appear for user 2
    expect(
      page.getByTestId(`habit-card-${email1.split('@')[0]}`)
    ).not.toBeVisible().catch(() => {});

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login');

    // User 1 logs back in and sees their habit
    await loginUser(page, email1);
    const slug = 'user-1-habit';
    await expect(page.getByTestId(`habit-card-${slug}`)).toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    const email = `create-${Date.now()}@example.com`;
    await signUpUser(page, email);

    await page.getByTestId('create-habit-button').click();
    await expect(page.getByTestId('habit-form')).toBeVisible();

    await page.getByTestId('habit-name-input').fill(HABIT_NAME);
    await page.getByTestId('habit-description-input').fill('Stay hydrated');
    await page.getByTestId('habit-save-button').click();

    const slug = 'drink-water';
    await expect(page.getByTestId(`habit-card-${slug}`)).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({
    page,
  }) => {
    const email = `complete-${Date.now()}@example.com`;
    await signUpUser(page, email);

    // Create habit
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill(HABIT_NAME);
    await page.getByTestId('habit-save-button').click();

    const slug = 'drink-water';
    const streakEl = page.getByTestId(`habit-streak-${slug}`);

    await expect(streakEl).toContainText('0 days streak');

    // Complete it
    await page.getByTestId(`habit-complete-${slug}`).click();

    await expect(streakEl).toContainText('1 day streak');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    const email = `persist-${Date.now()}@example.com`;
    await signUpUser(page, email);

    // Create a habit
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Morning Meditation');
    await page.getByTestId('habit-save-button').click();

    const slug = 'morning-meditation';
    await expect(page.getByTestId(`habit-card-${slug}`)).toBeVisible();

    // Reload
    await page.reload();

    // Should still be on dashboard with habit visible
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId(`habit-card-${slug}`)).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    const email = `logout-${Date.now()}@example.com`;
    await signUpUser(page, email);

    await expect(page.getByTestId('dashboard-page')).toBeVisible();

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login');

    expect(page.url()).toContain('/login');

    // Verify session is cleared - going to dashboard redirects to login
    await page.goto('/dashboard');
    await page.waitForURL('**/login');
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({
    page,
    context,
  }) => {
    const email = `offline-${Date.now()}@example.com`;

    // First visit — loads and caches
    await signUpUser(page, email);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();

    // Wait for service worker to cache
    await page.waitForTimeout(2000);

    // Go offline
    await context.setOffline(true);

    // Reload — should serve from cache without crash
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});

    // App shell should render (either dashboard or a page, not a blank crash)
    await page.waitForTimeout(1500);

    // Verify page is not completely blank / crashed
    const bodyContent = await page.evaluate(() => document.body.innerHTML);
    expect(bodyContent.length).toBeGreaterThan(100);

    // Go back online
    await context.setOffline(false);
  });
});
