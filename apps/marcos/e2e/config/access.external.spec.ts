import { test, expect } from '../support/test';
import { BASE_URL } from '../support/env';
import { fixture } from '../support/fixture';

const glass = fixture.LIST_PRICING_TABLE.find((p) => p.type === 'glass' && p.id !== 'GLASS_032')!;

test('an external store cannot delete a price', async ({ page }) => {
	const response = await page.request.post(`/config/prices/${glass.uuid}?/deletePrice`, {
		form: {},
		headers: { origin: BASE_URL }
	});

	expect(response.status()).toBe(403);
});
