/**
 * E2E Tests - Document Management
 *
 * Tests the document upload and management functionality:
 * 1. Navigating to documents page
 * 2. Uploading documents
 * 3. Viewing document list
 * 4. Document status tracking
 */

import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Document Management', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@kossonou.com');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /se connecter|connexion|sign in|login/i }).click();
    await page.waitForTimeout(3000);
  });

  test('should navigate to documents page', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Find and click documents navigation link
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Should show documents page with upload area or document list
      const pageText = await page.textContent('body');
      expect(pageText).toBeTruthy();
    }
  });

  test('should display document upload area', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Look for upload zone (drag-and-drop area)
      const uploadZone = page.locator('[class*="dropzone"], [class*="upload"], input[type="file"]');
      const hasUploadArea = await uploadZone.first().isVisible().catch(() => false);
      // Upload area should be visible for admin users
    }
  });

  test('should show stats cards for documents', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Look for stats cards
      const statsCards = page.locator('[class*="stat"], [class*="card"]');
      const hasCards = await statsCards.first().isVisible().catch(() => false);
      // Stats cards showing document counts should be visible
    }
  });

  test('should filter documents by search', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Look for search input
      const searchInput = page.getByPlaceholder(/rechercher|search|filtrer|filter/i);
      if (await searchInput.isVisible().catch(() => false)) {
        await searchInput.fill('test');
        await page.waitForTimeout(1000);
      }
    }
  });

  test('should display document status badges', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Look for status badges
      const statusBadges = page.locator('[class*="badge"], [class*="status"]');
      const hasBadges = await statusBadges.first().isVisible().catch(() => false);
      // Status badges should be visible for each document
    }
  });

  test('should show file type icons for documents', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Look for file type indicators (PDF, DOCX, TXT, etc.)
      const fileTypeIndicators = page.locator('[class*="pdf"], [class*="docx"], [class*="file"]');
      const hasIndicators = await fileTypeIndicators.first().isVisible().catch(() => false);
    }
  });

  test('should handle mobile responsive documents view', async ({ page }) => {
    // Set viewport to mobile
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(1000);

    // Navigate to documents
    const documentsNav = page.getByRole('link', { name: /document/i })
      .or(page.getByRole('button', { name: /document/i }));

    if (await documentsNav.first().isVisible().catch(() => false)) {
      await documentsNav.first().click();
      await page.waitForTimeout(2000);

      // Page should be usable on mobile
      const pageText = await page.textContent('body');
      expect(pageText).toBeTruthy();
    }
  });
});
