<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { BannerColor } from '@/components/generic/banner.type';
	import Icon from '@/components/generic/icon/Icon.svelte';
	import { IconSize, IconType } from '@/components/generic/icon/icon.enum';
	import { cn } from '@/utils';

	type ChipColor = 'blue' | 'yellow' | 'purple' | 'gray' | 'emerald';

	const valueColors: Record<BannerColor, string> = {
		blue: 'text-blue-700',
		red: 'text-red-700',
		green: 'text-green-700',
		purple: 'text-purple-700',
		amber: 'text-amber-700',
		violet: 'text-violet-700',
		indigo: 'text-indigo-700',
		teal: 'text-teal-700',
		sky: 'text-sky-700'
	};

	const dotColors: Record<BannerColor, string> = {
		blue: 'bg-blue-600',
		red: 'bg-red-600',
		green: 'bg-green-600',
		purple: 'bg-purple-600',
		amber: 'bg-amber-500',
		violet: 'bg-violet-600',
		indigo: 'bg-indigo-600',
		teal: 'bg-teal-600',
		sky: 'bg-sky-600'
	};

	const chipColors: Record<ChipColor, string> = {
		blue: 'bg-blue-500',
		yellow: 'bg-amber-400',
		purple: 'bg-purple-500',
		gray: 'bg-gray-700',
		emerald: 'bg-emerald-500'
	};

	interface Props extends HTMLButtonAttributes {
		icon: IconType;
		label: string;
		value?: string;
		color?: BannerColor;
		iconChip?: ChipColor;
	}

	let {
		icon,
		label,
		value = undefined,
		color = undefined,
		iconChip = undefined,
		class: className,
		...rest
	}: Props = $props();
</script>

<button
	type="button"
	{...rest}
	class={cn(
		'flex w-full cursor-pointer items-center gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-gray-50 active:bg-gray-100',
		className
	)}
>
	{#if iconChip}
		<span
			class={cn(
				'flex size-8 shrink-0 items-center justify-center rounded-lg text-white',
				chipColors[iconChip]
			)}
		>
			<Icon type={icon} />
		</span>
	{:else}
		<span class="text-gray-500">
			<Icon type={icon} />
		</span>
	{/if}
	<span class="font-medium text-gray-900">{label}</span>
	{#if value}
		<span
			class={cn(
				'ml-auto flex min-w-0 items-center gap-2 text-right font-semibold',
				color ? valueColors[color] : 'text-gray-700'
			)}
		>
			{#if color}
				<span class={cn('size-2 shrink-0 rounded-full', dotColors[color])}></span>
			{/if}
			<span class="truncate">{value}</span>
		</span>
	{/if}
	<span class={cn('text-gray-400', !value && 'ml-auto')}>
		<Icon type={IconType.RIGHT} size={IconSize.SMALL} />
	</span>
</button>
