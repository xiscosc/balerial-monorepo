<script lang="ts">
	import { IconType } from '@/components/generic/icon/icon.enum';
	import { Changelogs } from '@/data/changelog';
	import type { Changelog } from '@/type/changelog.type';
	import ListRowButton from '@/components/generic/button/ListRowButton.svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';

	const lastChange: Changelog = Changelogs.slice(-1)[0];
</script>

<div class="w-full py-2">
	<div
		class="flex w-full flex-col gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 shadow-xs md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:shadow-none lg:grid-cols-3 [&>button]:md:rounded-2xl [&>button]:md:border [&>button]:md:border-gray-200 [&>button]:md:shadow-xs"
	>
		<ListRowButton
			icon={IconType.SEARCH}
			iconChip="blue"
			label="Buscar cliente"
			class="py-4 text-lg"
			onclick={() => goto(resolve('/customers/search'))}
		/>
		<ListRowButton
			icon={IconType.LIST}
			iconChip="yellow"
			label="Listado pedidos"
			class="py-4 text-lg"
			onclick={() => goto(resolve('/orders/list'))}
		/>
		<ListRowButton
			icon={IconType.ORDER_QUOTE}
			iconChip="purple"
			label="Listado de presupuestos"
			class="py-4 text-lg"
			onclick={() => goto(resolve('/orders/list?status=quote'))}
		/>
		<ListRowButton
			icon={IconType.QR}
			iconChip="gray"
			label="Escanear resguardo"
			class="py-4 text-lg"
			onclick={() => goto(resolve('/orders/scan'))}
		/>
		<ListRowButton
			icon={IconType.FORM}
			iconChip="emerald"
			label="Crear nota"
			class="py-4 text-lg"
			onclick={() => goto(resolve('/orders/new'))}
		/>
	</div>
</div>

<div class="flex flex-row items-center justify-center pt-3">
	<span class="text-xs text-gray-500">
		Tienda principal <span class="font-semibold">({lastChange.version})</span>
	</span>
</div>
