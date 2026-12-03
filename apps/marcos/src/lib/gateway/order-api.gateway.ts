import { BaseApiGateway } from '@/gateway/base-api.gateway';
import { OrderRepresentationUtilities } from '@/shared/order/order-representation.utilities';
import type {
	FileType,
	FullOrder,
	OrderStatus,
	File,
	ImageVariant
} from '@marcsimolduressonsardina/contracts/type';
import type { BatchOperation } from '@/type/api.type';

export type OrderListRequest = {
	status: OrderStatus;
	descendent: boolean;
	unlinkedOnly: boolean;
};

export class OrderApiGateway extends BaseApiGateway {
	public static async patchOrders(orderIds: string[], operations: BatchOperation[]) {
		await this.requestWithErrorHandling<{ result: string }>('PATCH', '/api/orders', {
			orderIds,
			operations
		});
	}

	public static async linkCustomer(orderId: string, customerId: string): Promise<void> {
		await this.requestWithErrorHandling<{ status: string }>('POST', `/api/orders/${orderId}/link`, {
			customerId
		});
	}

	public static async searchOrders(query: string, filters: OrderListRequest): Promise<FullOrder[]> {
		const response = await this.requestWithErrorHandling<{ results: FullOrder[] }>(
			'POST',
			'/api/orders/search',
			{ query, ...filters }
		);

		return OrderRepresentationUtilities.hydrateFullOrderDates(response.results);
	}

	public static async getOrderList(
		filters: OrderListRequest,
		lastKey: Record<string, string | number> | undefined
	): Promise<{ orders: FullOrder[]; nextKey?: Record<string, string | number> }> {
		const listResponse = await this.requestWithErrorHandling<{
			orders: FullOrder[];
			nextKey?: Record<string, string | number>;
		}>('POST', '/api/orders/list', { lastKey, ...filters });

		return {
			orders: OrderRepresentationUtilities.hydrateFullOrderDates(listResponse.orders),
			nextKey: listResponse.nextKey
		};
	}

	public static async deleteOrderFile(orderId: string, fileId: string): Promise<void> {
		const response = await fetch(`/api/orders/${orderId}/files/${fileId}`, {
			method: 'DELETE',
			headers: {
				'content-type': 'application/json'
			}
		});

		if (response.status !== 200) {
			throw new Error('Error deleting file');
		}
	}

	public static async createOrderFile(
		orderId: string,
		filename: string,
		fileType?: FileType,
		imageVariant?: ImageVariant
	): Promise<File> {
		const response = await fetch(`/api/orders/${orderId}/files`, {
			method: 'POST',
			body: JSON.stringify({ filename, fileType, imageVariant }),
			headers: {
				'content-type': 'application/json'
			}
		});

		if (response.status !== 201) {
			throw new Error('Error creating file');
		}

		const file = (await response.json()) as File;
		return file;
	}

	public static async getOrderFile(orderId: string, fileId: string): Promise<File> {
		const response = await fetch(`/api/orders/${orderId}/files/${fileId}`, {
			method: 'GET',
			headers: {
				'content-type': 'application/json'
			}
		});

		if (response.status !== 200) {
			throw new Error('Error getting file');
		}

		const file = (await response.json()) as File;
		return file;
	}
}
