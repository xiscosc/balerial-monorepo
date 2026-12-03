import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { ServiceFactory } from '@marcsimolduressonsardina/core/service';
import { AuthService } from '$lib/server/service/auth.service';
import { ServerTracking } from '@/server/shared/tracking';
import { PublicOrderUtilities } from '@/server/shared/order/public-order.utilities';
import { OrderStatus } from '@marcsimolduressonsardina/contracts/type';

export const load = (async ({ params, locals }) => {
	const { id } = params as { id: string };

	if (id == null) {
		redirect(303, 'https://marcsimoldures.com/');
	}

	if (locals.user != null) {
		redirect(303, `/s/${id}`);
	}

	const publicServices = ServiceFactory.createPublic(AuthService.generatePublicConfiguration());
	const receiptService = publicServices.publicReceiptService;
	const fullOrder = await receiptService.getPublicOrder(id);
	if (fullOrder == null) {
		redirect(303, 'https://marcsimoldures.com/');
	}

	if (fullOrder.order.status === OrderStatus.QUOTE) {
		redirect(303, `/s/${id}`);
	}

	ServerTracking.anonymousEvent('public_order_viewed', {
		context: locals.trackingContext,
		orderId: fullOrder.order.id,
		customerId: fullOrder.order.customer.id,
		properties: {
			trackingVersion: 2,
			shortId: fullOrder.order.shortId
		}
	});

	return {
		fullOrder: PublicOrderUtilities.toPublicFullOrder(fullOrder),
		userLoggedIn: locals.user != null
	};
}) satisfies PageServerLoad;
