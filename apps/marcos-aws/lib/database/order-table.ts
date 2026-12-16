const shortIdIndex = { name: 'shortId', partitionKey: 'shortId' } as const;
const storeIndex = { name: 'store', partitionKey: 'storeId', sortKey: 'timestamp' } as const;

export const orderTableKeys = {
	partitionKey: 'uuid',
	shortIdIndex,
	storeIndex,
	indexes: [
		{ name: 'customer', partitionKey: 'customerUuid', sortKey: 'timestamp' },
		shortIdIndex,
		{ name: 'status', partitionKey: 'status', sortKey: 'timestamp' },
		storeIndex,
		{ name: 'publicId', partitionKey: 'publicId' }
	]
} as const;
