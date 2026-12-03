import { OrderStatus } from '@marcsimolduressonsardina/contracts/type';
import { ButtonVariant } from '@/components/generic/button/button.enum';
import { IconType } from '@/components/generic/icon/icon.enum';
import type { BannerColor } from '@/components/generic/banner.type';

interface IUIInfo {
	colors: ButtonVariant;
	staticColor: string;
	bannerColor: BannerColor;
	statusIcon: IconType;
}

export function getStatusUIInfo(status: OrderStatus, getVariant: boolean = false): IUIInfo {
	let colors = ButtonVariant.ORDER_GENERIC;
	let staticColor = '';
	let bannerColor = 'blue' as BannerColor;
	let statusIcon = IconType.ORDER_DEFAULT;
	switch (status) {
		case OrderStatus.PENDING:
			staticColor = 'bg-blue-700/85';
			bannerColor = 'blue';
			colors = getVariant ? ButtonVariant.ORDER_PENDING_VARIANT : ButtonVariant.ORDER_PENDING;
			statusIcon = IconType.ORDER_PENDING;
			break;
		case OrderStatus.FINISHED:
			staticColor = 'bg-amber-600/85';
			bannerColor = 'amber';
			colors = getVariant ? ButtonVariant.ORDER_FINISHED_VARIANT : ButtonVariant.ORDER_FINISHED;
			statusIcon = IconType.ORDER_FINISHED;
			break;
		case OrderStatus.PICKED_UP:
			staticColor = 'bg-green-700/85';
			bannerColor = 'green';
			colors = getVariant ? ButtonVariant.ORDER_PICKED_UP_VARIANT : ButtonVariant.ORDER_PICKED_UP;
			statusIcon = IconType.ORDER_PICKED_UP;
			break;
		case OrderStatus.DELETED:
			break;
		case OrderStatus.QUOTE:
			staticColor = 'bg-purple-700/85';
			bannerColor = 'purple';
			colors = getVariant ? ButtonVariant.ORDER_QUOTE_VARIANT : ButtonVariant.ORDER_QUOTE;
			statusIcon = IconType.ORDER_QUOTE;
			break;
	}

	return { statusIcon, colors, staticColor, bannerColor };
}

export function getStatusUIInfoWithPaymentInfo(
	status: OrderStatus,
	payed: boolean,
	getVariant: boolean = false
): IUIInfo {
	const uiInfo = getStatusUIInfo(status, getVariant);

	if ((status === OrderStatus.PICKED_UP && !payed) || (status === OrderStatus.FINISHED && payed)) {
		return {
			...uiInfo,
			colors: getVariant ? ButtonVariant.DELETE_VARIANT : ButtonVariant.DELETE,
			staticColor: 'bg-red-600/85',
			bannerColor: 'red'
		};
	}

	return uiInfo;
}
