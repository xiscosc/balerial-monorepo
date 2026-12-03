import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { OrderUtilities } from '@marcsimolduressonsardina/core/util';
import { ServerTracking } from '@/server/shared/tracking';

export const POST: RequestHandler = async ({ request, locals, params }) => {
	const { id } = params;
	const { customerService, orderService } = locals.services!;
	const { customerId } = (await request.json()) as { customerId?: string };

	if (customerId == null) {
		return json({ error: 'customerId is required' }, { status: 400 });
	}

	const order = await orderService.getOrderById(id);
	if (order == null) {
		return json({ error: 'Order not found' }, { status: 404 });
	}

	if (!OrderUtilities.isOrderTemp(order)) {
		return json({ error: 'Order already has a customer' }, { status: 409 });
	}

	const customer = await customerService.getCustomerById(customerId);
	if (customer == null) {
		return json({ error: 'Customer not found' }, { status: 404 });
	}

	await orderService.addCustomerToTemporaryOrder(customer, order);
	await ServerTracking.event('order_customer_linked_from_search', {
		user: locals.user!,
		context: locals.trackingContext,
		orderId: order.id,
		customerId: customer.id
	});

	return json({ status: 'ok' });
};
