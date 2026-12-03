import { test, expect } from '../support/test';

const search = { query: 'e2e', status: 'pending', descendent: true, unlinkedOnly: false };

test('an external store cannot search orders', async ({ page }) => {
	const response = await page.request.post('/api/orders/search', { data: search });

	expect(response.status()).toBe(403);
});

test('an external store cannot search orders through an encoded api path', async ({ page }) => {
	const response = await page.request.post('/%61pi/orders/search', { data: search });

	expect(response.status()).toBe(403);
});

test('an external store can calculate prices', async ({ page }) => {
	const response = await page.request.post('/api/prices', {
		data: {
			partsToCalculateWithKey: [
				{ key: 'glass', part: { type: 'glass', id: 'GLASS_032', quantity: 1 } }
			],
			orderDimensions: {
				originalHeight: 30,
				originalWidth: 40,
				totalHeight: 30,
				totalWidth: 40,
				workingHeight: 30,
				workingWidth: 40
			}
		}
	});

	expect(response.status()).toBe(200);
	const [result] = (await response.json()) as { key: string; part?: unknown }[];
	expect(result.key).toBe('glass');
	expect(result.part).toBeDefined();
});
