import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import type { CustomerDto } from '@marcsimolduressonsardina/contracts/dto';
import { Entity } from 'dynamodb-toolbox/entity';
import { BatchGetRequest } from 'dynamodb-toolbox/entity/actions/batchGet';
import { DeleteItemCommand } from 'dynamodb-toolbox/entity/actions/delete';
import { PutItemCommand } from 'dynamodb-toolbox/entity/actions/put';
import { item } from 'dynamodb-toolbox/schema/item';
import { string } from 'dynamodb-toolbox/schema/string';
import { Table } from 'dynamodb-toolbox/table';
import { BatchGetCommand, execute } from 'dynamodb-toolbox/table/actions/batchGet';
import { QueryCommand } from 'dynamodb-toolbox/table/actions/query';
import { createDocumentClient } from './document-client';

const batchGetLimit = 100;
const pageSize = 25;

const customerSchema = item({
	uuid: string().key(),
	name: string(),
	normalizedName: string(),
	phone: string(),
	storeId: string()
} satisfies Record<keyof CustomerDto, unknown>);

function createCustomerEntity(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
	if (tableName == null) throw new Error('Table name customerTable can not be empty');
	if (tableName.length === 0) throw new Error('Table name must be set');

	const table = new Table({
		name: tableName,
		partitionKey: { name: 'uuid', type: 'string' },
		indexes: {
			store: {
				type: 'global',
				partitionKey: { name: 'storeId', type: 'string' },
				sortKey: { name: 'phone', type: 'string' }
			}
		},
		documentClient: createDocumentClient(clientConfig)
	});

	return new Entity({
		name: 'Customer',
		table,
		schema: customerSchema,
		entityAttribute: false,
		timestamps: false
	});
}

export class PublicCustomerRepositoryDynamoDb {
	private readonly entity;

	constructor(tableName: string | undefined, clientConfig: DynamoDBClientConfig) {
		this.entity = createCustomerEntity(tableName, clientConfig);
	}

	async getCustomerById(uuid: string): Promise<CustomerDto | null> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ partition: uuid })
			.send();
		return Items?.[0] ?? null;
	}
}

export class CustomerRepositoryDynamoDb {
	private readonly entity;

	constructor(
		tableName: string | undefined,
		private readonly storeId: string,
		clientConfig: DynamoDBClientConfig,
		private readonly InvalidKeyError: new (message: string) => Error
	) {
		this.entity = createCustomerEntity(tableName, clientConfig);
	}

	async getCustomerById(uuid: string): Promise<CustomerDto | null> {
		const { Items } = await this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({ partition: uuid })
			.options({ filters: { Customer: { attr: 'storeId', eq: this.storeId } } })
			.send();
		return Items?.[0] ?? null;
	}

	async getCustomersByIds(uuids: string[]): Promise<Record<string, CustomerDto>> {
		const customers: Record<string, CustomerDto> = {};
		for (let offset = 0; offset < uuids.length; offset += batchGetLimit) {
			const requests = uuids
				.slice(offset, offset + batchGetLimit)
				.map((uuid) => this.entity.build(BatchGetRequest).key({ uuid }));
			const command = this.entity.table.build(BatchGetCommand).requests(...requests);
			const { Responses } = await execute(command);
			for (const customer of Responses?.[0] ?? []) {
				if (customer?.storeId === this.storeId) customers[customer.uuid] = customer;
			}
		}
		return customers;
	}

	private queryStore(phone?: string) {
		return this.entity.table
			.build(QueryCommand)
			.entities(this.entity)
			.query({
				index: 'store',
				partition: this.storeId,
				range: phone === undefined ? undefined : { eq: phone }
			});
	}

	async getCustomerByPhone(phone: string): Promise<CustomerDto | null> {
		const { Items } = await this.queryStore(phone).options({ reverse: true, limit: 1 }).send();
		return Items?.[0] ?? null;
	}

	async getAllCustomersPaginated(exclusiveStartKey?: Record<string, string | number>): Promise<{
		elements: CustomerDto[];
		endKey?: Record<string, string | number>;
	}> {
		const { Items, LastEvaluatedKey } = await this.queryStore()
			.options({ reverse: true, limit: pageSize, exclusiveStartKey })
			.send();
		return { elements: Items ?? [], endKey: LastEvaluatedKey };
	}

	async searchCustomer(normalizedQuery: string): Promise<CustomerDto[]> {
		const { Items } = await this.queryStore()
			.options({
				reverse: true,
				maxPages: Infinity,
				filters: { Customer: { attr: 'normalizedName', contains: normalizedQuery } }
			})
			.send();
		return Items ?? [];
	}

	async createCustomer(customer: CustomerDto): Promise<void> {
		this.checkCustomerStore(customer);
		if (!customer.uuid || !customer.name || !customer.phone || !customer.storeId) {
			throw new Error('Invalid customer data');
		}

		const existing = await this.getCustomerByPhone(customer.phone);
		if (existing && existing.uuid !== customer.uuid) {
			throw new this.InvalidKeyError('There is already a customer with the same phone');
		}
		await this.entity.build(PutItemCommand).item(customer).send();
	}

	async deleteCustomer(customer: CustomerDto): Promise<void> {
		this.checkCustomerStore(customer);
		await this.entity.build(DeleteItemCommand).key({ uuid: customer.uuid }).send();
	}

	private checkCustomerStore(customer: CustomerDto) {
		if (customer.storeId !== this.storeId) throw new Error('Store id does not match');
	}
}
