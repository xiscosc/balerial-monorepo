export const customerTableKeys = {
	partitionKey: 'uuid',
	storeIndex: { name: 'store', partitionKey: 'storeId', sortKey: 'phone' }
} as const;
