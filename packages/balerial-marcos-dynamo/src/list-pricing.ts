import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import type {
	ListPriceDto,
	MaxAreaDto,
	MaxAreaM2Dto
} from '@marcsimolduressonsardina/contracts/dto';
import { Entity } from 'dynamodb-toolbox/entity';
import { BatchDeleteRequest } from 'dynamodb-toolbox/entity/actions/batchDelete';
import { BatchPutRequest } from 'dynamodb-toolbox/entity/actions/batchPut';
import { GetItemCommand } from 'dynamodb-toolbox/entity/actions/get';
import { PutItemCommand } from 'dynamodb-toolbox/entity/actions/put';
import { boolean } from 'dynamodb-toolbox/schema/boolean';
import { item } from 'dynamodb-toolbox/schema/item';
import { list } from 'dynamodb-toolbox/schema/list';
import { map } from 'dynamodb-toolbox/schema/map';
import { number } from 'dynamodb-toolbox/schema/number';
import { string } from 'dynamodb-toolbox/schema/string';
import { Table } from 'dynamodb-toolbox/table';
import {
	BatchWriteCommand,
	execute,
	type IBatchWriteRequest
} from 'dynamodb-toolbox/table/actions/batchWrite';
import { QueryCommand } from 'dynamodb-toolbox/table/actions/query';
import { createDocumentClient } from './document-client';

const batchWriteLimit = 25;

const areaSchema = map({
	d1: number(),
	d2: number(),
	price: number()
} satisfies Record<keyof MaxAreaDto, unknown>);

const areaM2Schema = map({
	a: number(),
	price: number()
} satisfies Record<keyof MaxAreaM2Dto, unknown>);

const listPriceSchema = item({
	uuid: string().key(),
	id: string(),
	type: string(),
	price: number(),
	minPrice: number().optional(),
	discountAllowed: boolean().optional(),
	description: string(),
	formula: string(),
	areas: list(areaSchema),
	areasM2: list(areaM2Schema).optional(),
	maxD1: number().optional(),
	maxD2: number().optional(),
	priority: number().optional(),
	floating: boolean().optional()
} satisfies Record<keyof ListPriceDto, unknown>);

export class ListPricingRepositoryDynamoDb {
	private readonly entity;

	constructor(
		tableName: string | undefined,
		clientConfig: DynamoDBClientConfig,
		private readonly InvalidKeyError: new (message: string) => Error
	) {
		if (tableName == null) {
			throw new Error('Table name listPricingTable can not be empty');
		}
		if (tableName.length === 0) {
			throw new Error('Table name must be set');
		}

		const table = new Table({
			name: tableName,
			partitionKey: { name: 'uuid', type: 'string' },
			indexes: {
				type: {
					type: 'global',
					partitionKey: { name: 'type', type: 'string' },
					sortKey: { name: 'id', type: 'string' }
				}
			},
			documentClient: createDocumentClient(clientConfig)
		});

		this.entity = new Entity({
			name: 'ListPrice',
			table,
			schema: listPriceSchema,
			entityAttribute: false,
			timestamps: false
		});
	}

	async getByTypeAndId(type: string, id: string): Promise<ListPriceDto | null> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ index: 'type', partition: type, range: { eq: id } })
			.options({ reverse: true, limit: 1 })
			.send();
		return Items?.[0] ?? null;
	}

	async getAllPricesByType(type: string): Promise<ListPriceDto[]> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ index: 'type', partition: type })
			.options({ reverse: true, maxPages: Infinity })
			.send();
		return Items ?? [];
	}

	async getByInternalId(uuid: string): Promise<ListPriceDto | null> {
		const { Item } = await this.entity.build(GetItemCommand).key({ uuid }).send();
		return Item ?? null;
	}

	async storeListPrice(price: ListPriceDto): Promise<void> {
		const existing = await this.getByTypeAndId(price.type, price.id);
		if (existing && existing.uuid !== price.uuid) {
			throw new this.InvalidKeyError('There is already a price with that id');
		}
		await this.entity.build(PutItemCommand).item(price).send();
	}

	async batchStoreListPrices(type: string, prices: ListPriceDto[]): Promise<void> {
		if (prices.length === 0) return;

		const currentPrices = await this.getAllPricesByType(type);
		const existingIds = new Set(currentPrices.map((price) => price.id));
		if (prices.some((price) => existingIds.has(price.id))) {
			throw new this.InvalidKeyError('There is already a price with that id');
		}
		await this.batchWrite(prices.map((price) => this.entity.build(BatchPutRequest).item(price)));
	}

	async deleteListPrices(uuids: string[]): Promise<void> {
		await this.batchWrite(uuids.map((uuid) => this.entity.build(BatchDeleteRequest).key({ uuid })));
	}

	private async batchWrite(requests: IBatchWriteRequest[]): Promise<void> {
		for (let offset = 0; offset < requests.length; offset += batchWriteLimit) {
			const batch = requests.slice(offset, offset + batchWriteLimit);
			const command = this.entity.table.build(BatchWriteCommand).requests(...batch);
			await execute(command);
		}
	}
}
