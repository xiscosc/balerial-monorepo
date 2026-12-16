<script lang="ts">
	import { IconSize } from '@/components/generic/icon/icon.enum';
	import Spinner from '@/components/generic/icon/Spinner.svelte';

	interface Props {
		text?: string | undefined;
	}

	let { text = undefined }: Props = $props();
</script>

<div class="flex w-full flex-col items-center justify-center gap-2 text-gray-900!">
	<Spinner size={IconSize.XXL} />
	{#if text != ''}
		<span class="text-md">
			{#if text != null}
				{text}
			{:else}
				Cargando...
			{/if}
		</span>
	{/if}
</div>
