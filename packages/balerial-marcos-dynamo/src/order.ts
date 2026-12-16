import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import type {
	ItemDto,
	OrderDto,
	PPDimensionsDto,
	PreCalculatedItemPartDto
} from '@marcsimolduressonsardina/contracts/dto';
import { Entity } from 'dynamodb-toolbox/entity';
import { BatchGetRequest } from 'dynamodb-toolbox/entity/actions/batchGet';
import type { Condition } from 'dynamodb-toolbox/entity/actions/parseCondition';
import { PutItemCommand } from 'dynamodb-toolbox/entity/actions/put';
import { UpdateAttributesCommand } from 'dynamodb-toolbox/entity/actions/updateAttributes';
import { boolean } from 'dynamodb-toolbox/schema/boolean';
import { item } from 'dynamodb-toolbox/schema/item';
import { list } from 'dynamodb-toolbox/schema/list';
import { map } from 'dynamodb-toolbox/schema/map';
import { number } from 'dynamodb-toolbox/schema/number';
import { string } from 'dynamodb-toolbox/schema/string';
import { Table } from 'dynamodb-toolbox/table';
import { BatchGetCommand, execute } from 'dynamodb-toolbox/table/actions/batchGet';
import { QueryCommand, type Query } from 'dynamodb-toolbox/table/actions/query';
import { createDocumentClient } from './document-client';

const batchGetLimit = 100;
const pageSize = 25;

const partSchema = map({
	type: string(),
	id: string(),
	quantity: number(),
	moldId: string().optional(),
	extraInfo: string().optional()
} satisfies Record<keyof PreCalculatedItemPartDto, unknown>);

const ppDimensionsSchema = map({
	up: number(),
	down: number(),
	left: number(),
	right: number()
} satisfies Record<keyof PPDimensionsDto, unknown>);

const itemSchema = map({
	width: number(),
	height: number(),
	floatingDistance: number().optional(),
	pp: number(),
	ppDimensions: ppDimensionsSchema.optional(),
	description: string(),
	normalizedDescription: string().optional(),
	predefinedObservations: list(string()),
	observations: string(),
	quantity: number(),
	deliveryDate: number(),
	instantDelivery: boolean().optional(),
	partsToCalculate: list(partSchema),
	exteriorWidth: number().optional(),
	exteriorHeight: number().optional(),
	dimensionsType: string().optional()
} satisfies Record<keyof ItemDto, unknown>);

const orderSchema = item({
	uuid: string().key(),
	shortId: string(),
	customerUuid: string(),
	timestamp: number(),
	storeId: string(),
	userId: string().optional(),
	userName: string(),
	amountPayed: number(),
	item: itemSchema,
	status: string(),
	hasArrow: boolean().optional(),
	location: string().optional(),
	notified: boolean().optional(),
	publicId: string().optional(),
	invoiced: boolean().optional()
} satisfies Record<keyof OrderDto, unknown>);

function createOrderEntity(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
	if (tableName == null) throw new Error('Table name orderTable can not be empty');
	if (tableName.length === 0) throw new Error('Table name must be set');

	const sortKey = { name: 'timestamp', type: 'number' } as const;
	const table = new Table({
		name: tableName,
		partitionKey: { name: 'uuid', type: 'string' },
		indexes: {
			customer: { type: 'global', partitionKey: { name: 'customerUuid', type: 'string' }, sortKey },
			shortId: { type: 'global', partitionKey: { name: 'shortId', type: 'string' } },
			status: { type: 'global', partitionKey: { name: 'status', type: 'string' }, sortKey },
			store: { type: 'global', partitionKey: { name: 'storeId', type: 'string' }, sortKey },
			publicId: { type: 'global', partitionKey: { name: 'publicId', type: 'string' } }
		},
		documentClient: createDocumentClient(clientConfig)
	});

	return new Entity({
		name: 'Order',
		table,
		schema: orderSchema,
		entityAttribute: false,
		timestamps: false
	});
}

type OrderEntity = ReturnType<typeof createOrderEntity>;
type PaginationKey = Record<string, string | number>;
const notDeleted = { attr: 'status', ne: 'deleted' } as const;

export class PublicOrderRepositoryDynamoDb {
	private readonly entity;

	constructor(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
		this.entity = createOrderEntity(tableName, clientConfig);
	}

	async getOrderByShortId(shortId: string): Promise<OrderDto | null> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ index: 'shortId', partition: shortId })
			.options({ reverse: true, maxPages: Infinity, filters: { Order: notDeleted } })
			.send();
		return (Items?.[0] as OrderDto | undefined) ?? null;
	}
}

export class OrderRepositoryDynamoDb {
	private readonly entity;

	constructor(
		tableName: string | undefined,
		private readonly storeId: string,
		clientConfig: DynamoDBClientConfig
	) {
		this.entity = createOrderEntity(tableName, clientConfig);
	}

	private async queryActiveOrders(query: Query<OrderEntity['table']>): Promise<OrderDto[]> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query(query)
			.options({
				reverse: true,
				maxPages: Infinity,
				filters: { Order: { and: [{ attr: 'storeId', eq: this.storeId }, notDeleted] } }
			})
			.send();
		return (Items ?? []) as OrderDto[];
	}

	async getOrderById(orderId: string): Promise<OrderDto | null> {
		const orders = await this.queryActiveOrders({ partition: orderId });
		return orders[0] ?? null;
	}

	async getOrderByPublicId(publicId: string): Promise<OrderDto | null> {
		const orders = await this.queryActiveOrders({ index: 'publicId', partition: publicId });
		return orders[0] ?? null;
	}

	async getOrdersByIds(orderIds: string[]): Promise<OrderDto[]> {
		const orders: OrderDto[] = [];
		for (let offset = 0; offset < orderIds.length; offset += batchGetLimit) {
			const requests = orderIds
				.slice(offset, offset + batchGetLimit)
				.map((uuid) => this.entity.build(BatchGetRequest).key({ uuid }));
			const command = this.entity.table.build(BatchGetCommand).requests(...requests);
			const { Responses } = await execute(command);
			for (const order of Responses?.[0] ?? []) {
				if (order?.storeId === this.storeId && order.status !== 'deleted')
					orders.push(order as OrderDto);
			}
		}
		return orders;
	}

	getOrdersByCustomerId(customerUuid: string): Promise<OrderDto[]> {
		return this.queryActiveOrders({ index: 'customer', partition: customerUuid });
	}

	getOrdersBetweenTs(customerUuid: string, startTs: number, endTs: number): Promise<OrderDto[]> {
		return this.queryActiveOrders({
			index: 'customer',
			partition: customerUuid,
			range: { between: [startTs, endTs] }
		});
	}

	private statusQuery(status: string, customerUuid?: string, description?: string) {
		const filters: Condition<OrderEntity>[] = [{ attr: 'storeId', eq: this.storeId }];
		if (customerUuid != null) filters.push({ attr: 'customerUuid', eq: customerUuid });
		if (description != null) {
			filters.push({ attr: 'item.normalizedDescription', contains: description });
		}
		return this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ index: 'status', partition: status })
			.options({ filters: { Order: { and: filters } } });
	}

	async getOrdersByStatus(status: string): Promise<OrderDto[]> {
		const { Items } = await this.statusQuery(status)
			.options((options) => ({ ...options, reverse: true, maxPages: Infinity }))
			.send();
		return (Items ?? []) as OrderDto[];
	}

	async getOrdersByStatusPaginated(
		status: string,
		startKey?: PaginationKey,
		descendent = true,
		customerUuid?: string
	): Promise<{ elements: OrderDto[]; endKey?: PaginationKey }> {
		const query = this.statusQuery(status, customerUuid);
		const elements: OrderDto[] = [];
		let endKey = startKey;
		do {
			const { Items, LastEvaluatedKey } = await query
				.options((options) => ({
					...options,
					reverse: descendent,
					exclusiveStartKey: endKey,
					limit: pageSize - elements.length
				}))
				.send();
			elements.push(...((Items ?? []) as OrderDto[]));
			endKey = LastEvaluatedKey;
		} while (endKey && elements.length < pageSize);
		return { elements, endKey };
	}

	async findOrdersByStatus(
		status: string,
		query: string,
		descendent = true,
		customerUuid?: string
	): Promise<OrderDto[]> {
		const { Items } = await this.statusQuery(status, customerUuid, query)
			.options((options) => ({ ...options, reverse: descendent, maxPages: Infinity }))
			.send();
		return (Items ?? []) as OrderDto[];
	}

	async createOrder(order: OrderDto): Promise<void> {
		if (order.storeId !== this.storeId) return;
		if (!order.uuid || !order.customerUuid || !order.timestamp || !order.storeId) {
			throw new Error('Invalid order data');
		}
		await this.entity.build(PutItemCommand).item(order).send();
	}

	private async updateOrder(
		order: OrderDto,
		fields: Partial<
			Pick<
				OrderDto,
				'notified' | 'invoiced' | 'location' | 'status' | 'amountPayed' | 'customerUuid'
			>
		>
	): Promise<void> {
		if (order.storeId !== this.storeId) throw new Error('Store id does not match');
		await this.entity
			.build(UpdateAttributesCommand)
			.item({ uuid: order.uuid, ...fields })
			.send();
	}

	setOrderNotified(order: OrderDto): Promise<void> {
		return this.updateOrder(order, { notified: order.notified ?? false });
	}

	setOrderInvoiced(order: OrderDto): Promise<void> {
		return this.updateOrder(order, { invoiced: order.invoiced ?? false });
	}

	setOrderStatus(order: OrderDto): Promise<void> {
		return this.updateOrder(order, { location: order.location ?? '', status: order.status });
	}

	updateAmountPayed(order: OrderDto): Promise<void> {
		return this.updateOrder(order, { amountPayed: order.amountPayed });
	}

	updateCustomerId(order: OrderDto): Promise<void> {
		return this.updateOrder(order, { customerUuid: order.customerUuid });
	}
}
