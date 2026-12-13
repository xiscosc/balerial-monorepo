import type {
	CalculatedItemWithPartTypes,
	Item,
	OrderStatus,
	OrderTotals
} from '@marcsimolduressonsardina/contracts/type';

export interface PublicOrder {
	id: string;
	shortId: string;
	publicId: string;
	createdAt: Date;
	amountPayed: number;
	item: Item;
	status: OrderStatus;
	hasArrow: boolean;
	user: {
		name: string;
	};
	customer: {
		name: string;
		phone: string;
	};
}

export interface PublicFullOrder {
	order: PublicOrder;
	calculatedItem: CalculatedItemWithPartTypes;
	totals: OrderTotals;
}
