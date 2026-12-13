import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { ServiceFactory } from '@marcsimolduressonsardina/core/service';
import { AuthService } from '$lib/server/service/auth.service';
import { ServerTracking } from '@/server/shared/tracking';
import { PublicOrderUtilities } from '@/server/shared/order/public-order.utilities';

export const load = (async ({ params, locals }) => {
	const { id } = params as { id: string };

	if (id == null) {
		redirect(303, 'https://marcsimoldures.com/');
	}

	try {
		const publicServices = ServiceFactory.createPublic(AuthService.generatePublicConfiguration());
		const receiptService = publicServices.publicReceiptService;
		const fullOrder = await receiptService.getPublicOrder(id);
		if (fullOrder == null) {
			redirect(303, 'https://marcsimoldures.com/');
		}

		ServerTracking.anonymousEvent('public_order_viewed', {
			context: locals.trackingContext,
			orderId: fullOrder.order.id,
			customerId: fullOrder.order.customer.id,
			properties: {
				trackingVersion: 1,
				shortId: fullOrder.order.shortId
			}
		});

		return {
			fullOrder: PublicOrderUtilities.toPublicFullOrder(fullOrder)
		};
	} catch {
		redirect(303, 'https://marcsimoldures.com/');
	}
}) satisfies PageServerLoad;
