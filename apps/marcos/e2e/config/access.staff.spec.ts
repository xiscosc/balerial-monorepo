import { test, expect } from '../support/test';
import { BASE_URL } from '../support/env';
import { fixture, locations } from '../support/fixture';

const glass = fixture.LIST_PRICING_TABLE.find((p) => p.type === 'glass' && p.id !== 'GLASS_032')!;
const headers = { origin: BASE_URL };

test('staff opening the config is sent to the home page', async ({ page }) => {
	const response = await page.request.get('/config', { maxRedirects: 0 });

	expect(response.status()).toBe(302);
	expect(response.headers().location).toBe('/');
});

test('staff cannot delete a price and it stays in the order form', async ({ page, orderForm }) => {
	const response = await page.request.post(`/config/prices/${glass.uuid}?/deletePrice`, {
		form: {},
		headers
	});
	expect(response.status()).toBe(403);

	await page.goto('/orders/new');
	await orderForm.addAndExpect(
		() => orderForm.addFromSection('Cristal', glass.id),
		'Falta cristal'
	);
});

test('staff cannot create a price', async ({ page }) => {
	const response = await page.request.post('/config/prices/new?/createOrEdit', {
		form: {},
		headers
	});

	expect(response.status()).toBe(403);
});

test('staff cannot save the locations', async ({ page }) => {
	const response = await page.request.post('/config/orders/locations?/saveLocations', {
		form: { locations: JSON.stringify(locations) },
		headers
	});

	expect(response.status()).toBe(403);
});
