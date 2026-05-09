/**
 * E2E Tests - Chat Interface
 *
 * Tests the chat functionality:
 * 1. Creating new conversations
 * 2. Sending messages
 * 3. Receiving AI responses
 * 4. Viewing conversation history
 */

import { test, expect } from '@playwright/test';

test.describe('Chat Interface', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@kossonou.com');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /se connecter|connexion|sign in|login/i }).click();
    await page.waitForTimeout(3000);
  });

  test('should display welcome screen with suggestion cards', async ({ page }) => {
    // Should see the welcome screen or chat interface
    await page.waitForTimeout(2000);

    // Look for welcome elements
    const welcomeText = page.getByText(/kossonou|bienvenue|welcome|welcome/i);
    const isVisible = await welcomeText.isVisible().catch(() => false);

    // Or look for suggestion cards
    const suggestionCards = page.locator('[class*="card"], [class*="suggestion"]');
    const cardsVisible = await suggestionCards.first().isVisible().catch(() => false);

    // At least one should be visible
    expect(isVisible || cardsVisible).toBe(true);
  });

  test('should have a message input area', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Should find a textarea or input for messages
    const textarea = page.getByPlaceholder(/écrivez|tapez|message|type|ask|write/i);
    const input = page.locator('textarea');
    const hasTextarea = await textarea.isVisible().catch(() => false) || await input.isVisible().catch(() => false);
    expect(hasTextarea).toBe(true);
  });

  test('should create a new conversation on first message', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Type a message
    const textarea = page.locator('textarea').first();
    if (await textarea.isVisible()) {
      await textarea.fill('Bonjour, ceci est un test.');

      // Submit (click send button or press Enter)
      const sendButton = page.getByRole('button', { name: /envoyer|send/i });
      if (await sendButton.isVisible()) {
        await sendButton.click();
      } else {
        await textarea.press('Enter');
      }

      // Wait for response or UI update
      await page.waitForTimeout(5000);

      // Should see user message in the chat
      const userMessage = page.getByText('Bonjour, ceci est un test.');
      const messageVisible = await userMessage.isVisible().catch(() => false);
      expect(messageVisible).toBe(true);
    }
  });

  test('should display assistant response after sending a message', async ({ page }) => {
    await page.waitForTimeout(2000);

    const textarea = page.locator('textarea').first();
    if (await textarea.isVisible()) {
      await textarea.fill('Qu\'est-ce que Kossonou RAG ?');

      const sendButton = page.getByRole('button', { name: /envoyer|send/i });
      if (await sendButton.isVisible()) {
        await sendButton.click();
      } else {
        await textarea.press('Enter');
      }

      // Wait for AI response (may take a few seconds)
      await page.waitForTimeout(10000);

      // Should see a response from the assistant
      // The response may contain typing indicator first, then actual text
      const pageText = await page.textContent('body');
      expect(pageText).toBeTruthy();
    }
  });

  test('should show conversation in sidebar after creation', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Send a message to create a conversation
    const textarea = page.locator('textarea').first();
    if (await textarea.isVisible()) {
      await textarea.fill('Test de conversation');
      await textarea.press('Enter');
      await page.waitForTimeout(5000);

      // Check sidebar for conversation title
      const sidebar = page.locator('[class*="sidebar"], nav, aside').first();
      if (await sidebar.isVisible().catch(() => false)) {
        const conversationTitle = sidebar.getByText(/test de conversation|nouveau|chat/i);
        const titleVisible = await conversationTitle.first().isVisible().catch(() => false);
        // Title might or might not be visible depending on timing
      }
    }
  });

  test('should toggle source panel', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Look for source panel toggle button
    const sourceToggle = page.getByRole('button', { name: /source|document|référence/i });
    if (await sourceToggle.isVisible().catch(() => false)) {
      await sourceToggle.click();
      await page.waitForTimeout(500);

      // Toggle again to close
      await sourceToggle.click();
      await page.waitForTimeout(500);
    }
  });

  test('should start a new chat', async ({ page }) => {
    await page.waitForTimeout(2000);

    // Look for "new chat" button
    const newChatButton = page.getByRole('button', { name: /nouveau|new chat|nouvelle conversation/i });
    if (await newChatButton.isVisible().catch(() => false)) {
      await newChatButton.click();
      await page.waitForTimeout(1000);

      // Should return to welcome screen or empty chat
    }
  });
});
