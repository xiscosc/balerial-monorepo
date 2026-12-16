import { type ICorePublicConfiguration } from '../configuration/core-configuration.interface';
import { PublicCustomerRepositoryDynamoDb } from '@balerial/marcos-dynamo/customer';
import { getClientConfiguration } from '../configuration/configuration.util';
import { PublicOrderRepositoryDynamoDb } from '@balerial/marcos-dynamo/order';
import type { FullOrder } from '@marcsimolduressonsardina/contracts/type';
import { CalculatedItemService } from './calculated-item.service';
import { CustomerService } from './customer.service';
import { OrderService } from './order.service';

export class PublicReceiptService {
	private readonly publicOrderRepository: PublicOrderRepositoryDynamoDb;
	private readonly publicCustomerRepository: PublicCustomerRepositoryDynamoDb;
	private readonly calculatedItemService: CalculatedItemService;

	constructor(config: ICorePublicConfiguration, calculatedItemService: CalculatedItemService) {
		this.publicCustomerRepository = new PublicCustomerRepositoryDynamoDb(
			config.customerTable,
			getClientConfiguration(config)
		);
		this.publicOrderRepository = new PublicOrderRepositoryDynamoDb(
			config.orderTable,
			getClientConfiguration(config)
		);
		this.calculatedItemService = calculatedItemService;
	}

	public async getPublicOrder(shortId: string): Promise<FullOrder | null> {
		const orderDto = await this.publicOrderRepository.getOrderByShortId(shortId);
		if (orderDto == null) return null;
		const customerDto = await this.publicCustomerRepository.getCustomerById(orderDto.customerUuid);
		if (customerDto == null) return null;
		const customer = CustomerService.fromDto(customerDto);
		const order = OrderService.fromDto(orderDto, customer);
		const calculatedItem = await this.calculatedItemService.getCalculatedItem(order.id);
		if (calculatedItem == null) return null;

		return {
			order,
			calculatedItem,
			totals: OrderService.getTotalsForOrder(order, calculatedItem)
		};
	}
}
