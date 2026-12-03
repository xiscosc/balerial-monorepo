<script lang="ts">
	import { enhance } from '$app/forms';
	import BottomSheet from '@/components/generic/BottomSheet.svelte';
	import ListRowButton from '@/components/generic/button/ListRowButton.svelte';
	import { ButtonVariant, ButtonTextVariant } from '@/components/generic/button/button.enum';
	import MarcosButton from '@/components/generic/button/MarcosButton.svelte';
	import { type FullOrder } from '@marcsimolduressonsardina/contracts/type';
	import { IconType } from '@/components/generic/icon/icon.enum';
	import BottomSheetLoading from '@/components/generic/BottomSheetLoading.svelte';
	import { OrderActionNames } from '@/shared/mappings/order.mapping';

	interface Props {
		fullOrder: FullOrder;
	}

	let { fullOrder }: Props = $props();
	const order = $derived(fullOrder.order);

	let loading = $state(false);
	let closeSheet = $state(() => {});
</script>

<BottomSheet
	title="Gestionar factura pedido"
	description="Cambiar el estado de facturación del pedido"
	iconType={IconType.INVOICED}
	bind:close={closeSheet}
>
	{#snippet trigger({ props }: { props: Record<string, unknown> })}
		<ListRowButton
			{...props}
			icon={order.invoiced ? IconType.INVOICED : IconType.NOT_INVOICED}
			label="Factura"
			value={order.invoiced ? 'Facturado' : 'No facturado'}
			color={order.invoiced ? 'green' : 'red'}
			aria-label={order.invoiced ? 'Facturado' : 'No Facturado'}
		/>
	{/snippet}

	{#snippet action()}
		<div class="flex flex-col gap-2">
			{#if loading}
				<BottomSheetLoading />
			{:else if order.invoiced}
				<form
					method="post"
					class="flex flex-col gap-2"
					action={`?/${OrderActionNames.SET_NOT_INVOICED}`}
					use:enhance={() => {
						loading = true;
						return async ({ update, result }) => {
							await update();
							loading = false;
							if (result.type === 'success') closeSheet();
						};
					}}
				>
					<MarcosButton
						icon={IconType.NOT_INVOICED}
						textVariant={ButtonTextVariant.NO_COLOR}
						variant={ButtonVariant.DELETE_VARIANT}
						type="submit"
					>
						Marcar como no facturado
					</MarcosButton>
				</form>
			{:else}
				<form
					method="post"
					class="flex flex-col gap-2"
					action={`?/${OrderActionNames.SET_INVOICED}`}
					use:enhance={() => {
						loading = true;
						return async ({ update, result }) => {
							await update();
							loading = false;
							if (result.type === 'success') closeSheet();
						};
					}}
				>
					<MarcosButton
						icon={IconType.INVOICED}
						textVariant={ButtonTextVariant.NO_COLOR}
						variant={ButtonVariant.ORDER_PICKED_UP_VARIANT}
						type="submit"
					>
						Marcar como facturado
					</MarcosButton>
				</form>
			{/if}
		</div>
	{/snippet}
</BottomSheet>
