import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request, locals }) => {
	const { customerService } = locals.services!;
	const { lastKey } = (await request.json()) as { lastKey?: Record<string, string | number> };
	const customerPaginated = await customerService.getAllCustomersPaginated(lastKey);
	return json({ customers: customerPaginated.customers, lastKey: customerPaginated.nextKey });
};
