import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import type {
	CalculatedItemDto,
	CalculatedItemPartDto
} from '@marcsimolduressonsardina/contracts/dto';
import { Entity } from 'dynamodb-toolbox/entity';
import { BatchGetRequest } from 'dynamodb-toolbox/entity/actions/batchGet';
import { PutItemCommand } from 'dynamodb-toolbox/entity/actions/put';
import { boolean } from 'dynamodb-toolbox/schema/boolean';
import { item } from 'dynamodb-toolbox/schema/item';
import { list } from 'dynamodb-toolbox/schema/list';
import { map } from 'dynamodb-toolbox/schema/map';
import { number } from 'dynamodb-toolbox/schema/number';
import { string } from 'dynamodb-toolbox/schema/string';
import { Table } from 'dynamodb-toolbox/table';
import { BatchGetCommand, execute } from 'dynamodb-toolbox/table/actions/batchGet';
import { QueryCommand } from 'dynamodb-toolbox/table/actions/query';
import { createDocumentClient } from './document-client';

const batchGetLimit = 100;

const partSchema = map({
	priceId: string(),
	price: number(),
	discountAllowed: boolean().optional(),
	quantity: number(),
	description: string(),
	log: string().optional(),
	floating: boolean().optional()
} satisfies Record<keyof CalculatedItemPartDto, unknown>);

const calculatedItemSchema = item({
	orderUuid: string().key(),
	discount: number(),
	parts: list(partSchema),
	quantity: number()
} satisfies Record<keyof CalculatedItemDto, unknown>);

export class CalculatedItemRepositoryDynamoDb {
	private readonly entity;

	constructor(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
		if (tableName == null) {
			throw new Error('Table name calculatedItemTable can not be empty');
		}
		if (tableName.length === 0) {
			throw new Error('Table name must be set');
		}

		const table = new Table({
			name: tableName,
			partitionKey: { name: 'orderUuid', type: 'string' },
			documentClient: createDocumentClient(clientConfig)
		});

		this.entity = new Entity({
			name: 'CalculatedItem',
			table,
			schema: calculatedItemSchema,
			entityAttribute: false,
			timestamps: false
		});
	}

	async getCalculatedItemById(orderUuid: string): Promise<CalculatedItemDto | null> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ partition: orderUuid })
			.send();
		return Items?.[0] ?? null;
	}

	async getCalculatedItemsByIds(orderUuids: string[]): Promise<Record<string, CalculatedItemDto>> {
		const items: Record<string, CalculatedItemDto> = {};
		for (let offset = 0; offset < orderUuids.length; offset += batchGetLimit) {
			const requests = orderUuids
				.slice(offset, offset + batchGetLimit)
				.map((orderUuid) => this.entity.build(BatchGetRequest).key({ orderUuid }));
			const command = this.entity.table.build(BatchGetCommand).requests(...requests);
			const { Responses } = await execute(command);
			for (const dto of Responses?.[0] ?? []) {
				if (dto) items[dto.orderUuid] = dto;
			}
		}
		return items;
	}

	async createCalculatedItem(calculatedItem: CalculatedItemDto): Promise<void> {
		await this.entity.build(PutItemCommand).item(calculatedItem).send();
	}
}
