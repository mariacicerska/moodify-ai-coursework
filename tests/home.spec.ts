
import { test, expect } from '@playwright/test';

test('користувач отримує музичні рекомендації через API', async ({ page }) => {
  let receivedRequest: Record<string, unknown> | null = null;

  await page.route('**/api/recommendations', async (route) => {
    receivedRequest = route.request().postDataJSON();

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        analysis: {
          mood: 'calm',
          genre: 'ambient',
          energy: 'low',
          description: 'Хочу розслабитися після важкого дня',
        },
        recommendations: [
          {
            title: 'Weightless',
            artist: 'Marconi Union',
            mood: 'calm',
            genre: 'ambient',
            energy: 'low',
          },
        ],
        message: 'Тобі підійде спокійна музика для відпочинку.',
      }),
    });
  });

  await page.goto('/');

  await expect(page.locator('body')).toContainText('Moodify AI');

  await page.locator('#description').fill(
    'Хочу розслабитися після важкого дня',
  );

  await page.locator('#genre').fill('ambient');

  await page.locator('button[type="submit"]').click();

  await expect(page.locator('.track-card')).toBeVisible();
  await expect(page.locator('.track-card')).toContainText('Weightless');
  await expect(page.locator('.track-card')).toContainText('Marconi Union');

  expect(receivedRequest).toEqual({
    text: 'Хочу розслабитися після важкого дня',
    preferredGenre: 'ambient',
  });
});
