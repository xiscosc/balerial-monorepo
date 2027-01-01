export const listPricingTableKeys = {
	partitionKey: 'uuid',
	typeIndex: { name: 'type', partitionKey: 'type', sortKey: 'id' }
} as const;
