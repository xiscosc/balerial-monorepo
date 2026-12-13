import type { FullOrder } from '@marcsimolduressonsardina/contracts/type';
import type { PublicFullOrder } from '@/type/public-order.type';

export class PublicOrderUtilities {
	public static toPublicFullOrder(fullOrder: FullOrder): PublicFullOrder {
		const { order, calculatedItem, totals } = fullOrder;

		return {
			order: {
				id: order.id,
				shortId: order.shortId,
				publicId: order.publicId,
				createdAt: order.createdAt,
				amountPayed: order.amountPayed,
				item: order.item,
				status: order.status,
				hasArrow: order.hasArrow,
				user: { name: order.user.name.split(' ')[0] ?? '' },
				customer: { name: order.customer.name, phone: order.customer.phone }
			},
			calculatedItem,
			totals
		};
	}
}
