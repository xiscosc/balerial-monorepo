import type { Locator, Page } from '@playwright/test';
import { expect, test } from './support/test';

async function pauseScripts(page: Page) {
	const scripts = Promise.withResolvers<void>();
	await page.route('**/*', async (route) => {
		if (route.request().resourceType() === 'script') await scripts.promise;
		await route.fallback();
	});
	return scripts.resolve;
}

async function simulateSlowStartup(splash: Locator) {
	// Advance past the old four-second cutoff without slowing down the suite.
	await splash.evaluate((element) => {
		for (const animation of element.getAnimations({ subtree: true })) {
			animation.currentTime = 5000;
		}
	});
}

async function observeSplashDuringStartup(page: Page, splash: Locator) {
	const resumeScripts = await pauseScripts(page);
	try {
		await page.goto('/', { waitUntil: 'commit' });
		await expect(splash).toBeVisible();
		const exits = await splash.evaluateHandle((element) => {
			const counter = { count: 0 };
			element.addEventListener('animationstart', (event) => {
				if (event.target === element) counter.count++;
			});
			return counter;
		});
		await simulateSlowStartup(splash);
		await expect(splash).toBeVisible();
		expect(await exits.jsonValue()).toEqual({ count: 0 });
		return exits;
	} finally {
		resumeScripts();
	}
}

test('slow startup keeps the splash visible until a single exit', async ({ page }) => {
	const splash = page.locator('.splash');
	const exits = await observeSplashDuringStartup(page, splash);

	await expect(splash).toHaveCount(0, { timeout: 15000 });
	expect(await exits.jsonValue()).toEqual({ count: 1 });
	await expect(page.getByText('Buscar cliente', { exact: true })).toBeVisible();
});
