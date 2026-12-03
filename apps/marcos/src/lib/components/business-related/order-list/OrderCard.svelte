<script lang="ts">
	import { DateTime } from 'luxon';
	import { watch } from 'runed';
	import { OrderRepresentationUtilities } from '@/shared/order/order-representation.utilities';
	import { orderStatusMap } from '@/shared/mappings/order.mapping';
	import { getStatusUIInfo, getStatusUIInfoWithPaymentInfo } from '@/ui/ui.helper';
	import { OrderUtilities as CoreOrderUtilities } from '@marcsimolduressonsardina/core/util';
	import { ButtonVariant } from '@/components/generic/button/button.enum';
	import { IconSize, IconType } from '@/components/generic/icon/icon.enum';
	import Icon from '@/components/generic/icon/Icon.svelte';
	import { OrderStatus, type FullOrder } from '@marcsimolduressonsardina/contracts/type';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import MarcosButton from '@/components/generic/button/MarcosButton.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	interface Props {
		fullOrder: FullOrder;
		showCustomer?: boolean;
		isSelectMode?: boolean;
		isSelected?: boolean;
		handleSelectModeActivation: () => void;
		handleSelectOrder: (orderId: string, selected: boolean) => void;
	}

	let {
		fullOrder,
		showCustomer = true,
		isSelectMode = false,
		isSelected = false,
		handleSelectModeActivation,
		handleSelectOrder
	}: Props = $props();
	let order = $derived(fullOrder.order);
	let calculatedItem = $derived(fullOrder.calculatedItem);
	let internalSelected = $state(false);
	let measures = $derived(`${order.item.height}x${order.item.width} cm`);
	let mold = $derived(
		OrderRepresentationUtilities.getFirstMoldDescriptionFromOrder(order, calculatedItem)
	);

	function handlePublicIdClick() {
		handleSelectModeActivation();
		internalSelected = true;
	}
	watch(
		() => internalSelected,
		() => {
			if (isSelectMode) {
				handleSelectOrder(order.id, internalSelected);
			}
		}
	);

	watch(
		() => isSelected,
		() => {
			if (isSelectMode) {
				internalSelected = isSelected;
			}
		}
	);

	watch(
		() => isSelectMode,
		() => {
			if (!isSelectMode) {
				internalSelected = false;
			}
		}
	);
</script>

{#snippet infoPiece(icon: IconType, title: string, value: string, redText: boolean = false)}
	<div class="flex flex-col">
		<div class="flex items-center gap-2 text-gray-600">
			<Icon type={icon} />
			<span>{title}</span>
		</div>
		<div class="font-semibold" class:text-red-600={redText}>
			{value}
		</div>
	</div>
{/snippet}

<div
	class="mx-auto flex w-full flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-xs backdrop-blur-xl md:max-w-md"
>
	<div
		class={`p-2 text-white ${
			getStatusUIInfoWithPaymentInfo(order.status, fullOrder.totals.payed).staticColor
		}`}
	>
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-2 space-x-1 rounded-lg px-3 py-1 pr-2 text-sm">
				<Icon type={getStatusUIInfo(order.status).statusIcon} />
				{#if !isSelectMode}
					<span class="font-semibold">{orderStatusMap[order.status]}</span>
				{/if}
			</div>

			<div class="flex items-center gap-2">
				<button
					onclick={handlePublicIdClick}
					disabled={isSelectMode}
					class="cursor-pointer overflow-hidden text-[0.6rem] text-ellipsis whitespace-nowrap select-none disabled:cursor-default"
					id="order-public-id"
				>
					<span class="rounded-lg bg-white px-2 py-1 font-mono text-gray-800">
						{order.publicId}
					</span>
				</button>
				{#if isSelectMode}
					<div class="shrink-0">
						<Checkbox
							checked={isSelected}
							onCheckedChange={(checked: boolean) => {
								internalSelected = checked;
							}}
						/>
					</div>
				{/if}
			</div>
		</div>
	</div>

	<div class="flex flex-1 flex-col p-1 text-sm">
		<div class="grid flex-1 auto-rows-max grid-cols-2 items-start gap-2 p-3">
			{@render infoPiece(
				IconType.CLOCK,
				'Fecha',
				DateTime.fromJSDate(order.createdAt).toFormat('dd/MM/yyyy HH:mm')
			)}

			{#if showCustomer && !CoreOrderUtilities.isOrderTemp(order)}
				{@render infoPiece(IconType.USER, 'Cliente', order.customer.name)}
			{/if}

			{#if CoreOrderUtilities.isOrderTemp(order)}
				{@render infoPiece(
					IconType.USER,
					'Cliente',
					order.status === OrderStatus.QUOTE ? 'Presupuesto sin vincular' : 'Pedido sin vincular',
					true
				)}
			{/if}

			{#if order.status !== OrderStatus.QUOTE}
				{@render infoPiece(
					IconType.TRUCK,
					'Recogida',
					order.item.instantDelivery
						? 'Al momento'
						: DateTime.fromJSDate(order.item.deliveryDate).toFormat('dd/MM/yyyy')
				)}
			{/if}

			{#if order.status !== OrderStatus.QUOTE}
				{@render infoPiece(IconType.COINS, 'Pagado', fullOrder.totals.payed ? 'Sí' : 'No')}
			{/if}

			{#if order.status === OrderStatus.FINISHED}
				{@render infoPiece(IconType.LOCATION, 'Ubicación', order.location)}
			{/if}

			{@render infoPiece(IconType.RULER, 'Medidas', measures)}

			{#if mold}
				{@render infoPiece(IconType.MOLD, 'Moldura', mold)}
			{/if}
		</div>

		<div
			class="text-1 m-1 flex flex-row items-center justify-between rounded-md border border-gray-100 bg-gray-50 px-2 py-2"
		>
			<p>{order.item.description}</p>
			{#if order.item.quantity > 1}
				<div
					class="flex flex-row items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-slate-700"
				>
					<Icon type={IconType.ORDER_DEFAULT} size={IconSize.SMALL} />
					<p>{order.item.quantity}</p>
				</div>
			{/if}
		</div>
	</div>

	<!-- Footer Section -->
	<div class="flex items-center justify-between p-3">
		<div class="flex flex-row gap-1">
			{#if fullOrder.order.status === OrderStatus.FINISHED && fullOrder.order.notified}
				<div
					class="flex items-center rounded-md border border-emerald-500 bg-emerald-100 px-0.5 py-0.5 text-emerald-800"
				>
					<div class="flex items-center p-1">
						<Icon type={IconType.SENT} size={IconSize.SMALL} />
					</div>
				</div>
			{/if}

			{#if fullOrder.order.invoiced}
				<div
					class="flex items-center rounded-md border border-amber-500 bg-amber-100 px-0.5 py-0.5 text-amber-800"
				>
					<div class="flex items-center p-1">
						<Icon type={IconType.INVOICED} size={IconSize.SMALL} />
					</div>
				</div>
			{/if}

			{#if CoreOrderUtilities.isOrderTemp(order)}
				<div
					class="flex items-center gap-2 rounded-md border border-red-400 bg-red-50 px-0.5 py-0.5 text-red-700"
				>
					<div class="flex items-center p-1">
						<Icon type={IconType.USER_PLUS} size={IconSize.SMALL} />
					</div>
				</div>
			{/if}
		</div>
		<div class="flex flex-row justify-end gap-1 text-xs">
			{#if !CoreOrderUtilities.isOrderTemp(order)}
				<MarcosButton
					variant={ButtonVariant.NEUTRAL}
					icon={IconType.PRINTER}
					onclick={() => goto(resolve(`/orders/${order.id}/print`))}
				>
					Imprimir
				</MarcosButton>
			{/if}
			<MarcosButton
				variant={ButtonVariant.CUSTOMER}
				icon={CoreOrderUtilities.isOrderTemp(order) ? IconType.LINK : IconType.EYE}
				onclick={() => goto(resolve(`/orders/${order.id}`))}
			>
				{CoreOrderUtilities.isOrderTemp(order) ? `Vincular` : `Ver`}
			</MarcosButton>
		</div>
	</div>
</div>
