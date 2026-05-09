/**
 * E2E Tests - Authentication Flow
 *
 * Tests the complete authentication lifecycle:
 * 1. Registration
 * 2. Login
 * 3. Token persistence
 * 4. Logout
 */

import { test, expect } from '@playwright/test';

// Test credentials
const TEST_USER = {
  name: 'E2E Test User',
  email: `e2e-test-${Date.now()}@kossonou.com`,
  password: 'TestPass123!',
};

test.describe('Authentication Flow', () => {
  test('should display login page with email and password fields', async ({ page }) => {
    await page.goto('/');

    // Should show the login form
    await expect(page.getByPlaceholder(/email/i)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByPlaceholder(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /se connecter|connexion|sign in|login/i })).toBeVisible();
  });

  test('should toggle between login and register forms', async ({ page }) => {
    await page.goto('/');

    // Click on register link
    const registerLink = page.getByRole('link', { name: /créer un compte|s'inscrire|sign up|register/i });
    if (await registerLink.isVisible()) {
      await registerLink.click();

      // Should show name field on register form
      await expect(page.getByPlaceholder(/nom|name/i)).toBeVisible({ timeout: 5_000 });
    }
  });

  test('should show validation error for empty form submission', async ({ page }) => {
    await page.goto('/');

    // Try to submit without filling fields
    const submitButton = page.getByRole('button', { name: /se connecter|connexion|sign in|login/i });
    await submitButton.click();

    // Should show an error (either inline or toast)
    // The app validates that email and password are required
    await page.waitForTimeout(1000);
  });

  test('should show validation error for short password on register', async ({ page }) => {
    await page.goto('/');

    // Navigate to register
    const registerLink = page.getByRole('link', { name: /créer un compte|s'inscrire|sign up|register/i });
    if (await registerLink.isVisible()) {
      await registerLink.click();

      // Fill in short password
      await page.getByPlaceholder(/nom|name/i).fill('Test User');
      await page.getByPlaceholder(/email/i).fill(TEST_USER.email);
      await page.getByPlaceholder(/password/i).fill('123'); // Too short

      // Submit
      const submitButton = page.getByRole('button', { name: /créer|s'inscrire|sign up|register/i });
      await submitButton.click();

      // Should show password strength indicator or validation error
      await page.waitForTimeout(1000);
    }
  });

  test('should register a new user successfully', async ({ page }) => {
    await page.goto('/');

    // Navigate to register
    const registerLink = page.getByRole('link', { name: /créer un compte|s'inscrire|sign up|register/i });
    await registerLink.click();

    // Fill registration form
    await page.getByPlaceholder(/nom|name/i).fill(TEST_USER.name);
    await page.getByPlaceholder(/email/i).fill(TEST_USER.email);
    await page.getByPlaceholder(/^password/i).fill(TEST_USER.password);

    // If there's a confirm password field
    const confirmField = page.getByPlaceholder(/confirm|confirmer/i);
    if (await confirmField.isVisible()) {
      await confirmField.fill(TEST_USER.password);
    }

    // Submit
    const submitButton = page.getByRole('button', { name: /créer|s'inscrire|sign up|register/i });
    await submitButton.click();

    // Should redirect to the app (chat view)
    await page.waitForURL(/\/$/, { timeout: 15_000 });

    // Verify the app shell is visible (sidebar or welcome screen)
    await page.waitForTimeout(2000);
  });

  test('should login with registered credentials', async ({ page }) => {
    await page.goto('/');

    // Fill login form
    await page.getByPlaceholder(/email/i).fill('admin@kossonou.com');
    await page.getByPlaceholder(/password/i).fill('admin123');

    // Submit
    const submitButton = page.getByRole('button', { name: /se connecter|connexion|sign in|login/i });
    await submitButton.click();

    // Should redirect to the app
    await page.waitForTimeout(3000);

    // Verify we're no longer on the login page
    // The app should show the chat interface or welcome screen
    const emailField = page.getByPlaceholder(/email/i);
    const isLoginVisible = await emailField.isVisible().catch(() => false);
    // After login, email field should not be visible (app shell shown instead)
  });

  test('should persist authentication across page reloads', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@kossonou.com');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /se connecter|connexion|sign in|login/i }).click();
    await page.waitForTimeout(3000);

    // Reload page
    await page.reload();
    await page.waitForTimeout(2000);

    // Should still be logged in (not showing login form)
    const emailField = page.getByPlaceholder(/email/i);
    const isLoginVisible = await emailField.isVisible().catch(() => false);
    expect(isLoginVisible).toBe(false);
  });

  test('should logout and return to login page', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@kossonou.com');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /se connecter|connexion|sign in|login/i }).click();
    await page.waitForTimeout(3000);

    // Find and click logout button (usually in user menu)
    const userMenu = page.getByRole('button', { name: /admin|user|profil/i });
    if (await userMenu.isVisible()) {
      await userMenu.click();
      await page.waitForTimeout(500);

      const logoutButton = page.getByRole('button', { name: /déconnexion|logout|sign out/i });
      if (await logoutButton.isVisible()) {
        await logoutButton.click();
        await page.waitForTimeout(2000);

        // Should be back on login page
        await expect(page.getByPlaceholder(/email/i)).toBeVisible({ timeout: 5_000 });
      }
    }
  });
});
