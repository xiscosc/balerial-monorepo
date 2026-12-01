import { test, expect } from '../support/test';
import { runId } from '../support/fixture';

test('staff cannot start a mold price import', async ({ page }) => {
	const response = await page.request.post('/api/prices/molds/upload', {
		data: { filename: `missing-${runId}.xlsx` }
	});

	expect(response.status()).toBe(403);
});
