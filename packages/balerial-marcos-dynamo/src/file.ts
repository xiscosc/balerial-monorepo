import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import type { FileDto } from '@marcsimolduressonsardina/contracts/dto';
import { Entity } from 'dynamodb-toolbox/entity';
import { DeleteItemCommand } from 'dynamodb-toolbox/entity/actions/delete';
import { GetItemCommand } from 'dynamodb-toolbox/entity/actions/get';
import { PutItemCommand } from 'dynamodb-toolbox/entity/actions/put';
import { item } from 'dynamodb-toolbox/schema/item';
import { string } from 'dynamodb-toolbox/schema/string';
import { Table } from 'dynamodb-toolbox/table';
import { QueryCommand } from 'dynamodb-toolbox/table/actions/query';
import { createDocumentClient } from './document-client';

const fileSchema = item({
	orderUuid: string().key(),
	fileUuid: string().key(),
	type: string(),
	key: string(),
	thumbnailKey: string().optional(),
	optimizedKey: string().optional(),
	originalFilename: string()
} satisfies Record<keyof FileDto, unknown>);

export class FileRepositoryDynamoDb {
	private readonly entity;

	constructor(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
		if (tableName == null) {
			throw new Error('Table name fileTable can not be empty');
		}
		if (tableName.length === 0) {
			throw new Error('Table name must be set');
		}

		const table = new Table({
			name: tableName,
			partitionKey: { name: 'orderUuid', type: 'string' },
			sortKey: { name: 'fileUuid', type: 'string' },
			documentClient: createDocumentClient(clientConfig)
		});

		this.entity = new Entity({
			name: 'File',
			table,
			schema: fileSchema,
			entityAttribute: false,
			timestamps: false
		});
	}

	async createFile(file: FileDto): Promise<void> {
		await this.entity.build(PutItemCommand).item(file).send();
	}

	async getFile(orderUuid: string, fileUuid: string): Promise<FileDto | null> {
		const { Item } = await this.entity.build(GetItemCommand).key({ orderUuid, fileUuid }).send();
		return Item ?? null;
	}

	async getFilesByOrder(orderUuid: string): Promise<FileDto[]> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ partition: orderUuid })
			.options({ reverse: true, maxPages: Infinity })
			.send();
		return Items ?? [];
	}

	async deleteFile(orderUuid: string, fileUuid: string): Promise<void> {
		await this.entity.build(DeleteItemCommand).key({ orderUuid, fileUuid }).send();
	}
}
