import { beforeAll, describe, expect, test } from 'bun:test';
import { OrderRepositoryDynamoDb } from '@balerial/marcos-dynamo/order';
import type { OrderDto } from '@marcsimolduressonsardina/contracts/dto';
import { OrderStatus, type FullOrder } from '@marcsimolduressonsardina/contracts/type';
import { getClientConfiguration } from '../../src/configuration/configuration.util';
import {
	calculatedItemOf,
	config,
	customersById,
	expectedTotal,
	publicServices,
	reserve,
	services,
	STORE
} from '../support';

const { orderService, calculatedItemService } = services();

const without = {
	userId: (order: Partial<OrderDto>) => delete order.userId,
	publicId: (order: Partial<OrderDto>) => delete order.publicId,
	'item.normalizedDescription': ({ item }: { item: Partial<OrderDto['item']> }) =>
		delete item.normalizedDescription
};

const [source] = reserve(1, (o) => o.status === 'pending' && customersById.has(o.customerUuid));
const total = expectedTotal(calculatedItemOf(source!.uuid));
const oldOrders = Object.entries(without).map(([field, remove], i) => {
	const dto: OrderDto = {
		...structuredClone(source!),
		uuid: crypto.randomUUID(),
		shortId: crypto.randomUUID().slice(0, 10),
		timestamp: Date.UTC(2024, 9, 1 + i, 10)
	};
	remove(dto);
	return { field, dto };
});

beforeAll(async () => {
	const repository = new OrderRepositoryDynamoDb(
		config().orderTable,
		STORE,
		getClientConfiguration(config())
	);
	const calculatedItem = (await calculatedItemService.getCalculatedItem(source!.uuid))!;
	for (const { dto } of oldOrders) {
		await repository.createOrder(dto);
		await calculatedItemService.saveCalculatedItem({ ...calculatedItem, orderId: dto.uuid });
	}
});

describe('orders stored before userId, publicId and normalizedDescription existed', () => {
	for (const { field, dto } of oldOrders) {
		const expectOldOrder = (full?: FullOrder | null) => {
			expect(full?.order).toMatchObject({ id: dto.uuid, createdAt: new Date(dto.timestamp) });
			expect(full!.totals.total).toBeCloseTo(total, 2);
		};
		const find = (orders: FullOrder[]) => orders.find((o) => o.order.id === dto.uuid);

		test(`without ${field}: loads in the list, its page, its customer and its receipt`, async () => {
			const list = await orderService.getOrdersByStatusPaginated(
				OrderStatus.PENDING,
				undefined,
				false
			);
			expectOldOrder(find(list.orders));
			expectOldOrder(await orderService.getFullOrderById(dto.uuid));
			expectOldOrder(find((await orderService.getOrdersByCustomerId(dto.customerUuid))!));
			expectOldOrder(await publicServices().publicReceiptService.getPublicOrder(dto.shortId));
		});
	}

	for (const { field, dto } of oldOrders) {
		test(`without ${field}: can be turned into a quote`, async () => {
			await orderService.moveOrderToQuote((await orderService.getOrderById(dto.uuid))!);
			expect((await orderService.getOrderById(dto.uuid))!.status).toBe(OrderStatus.QUOTE);
		});
	}
});
