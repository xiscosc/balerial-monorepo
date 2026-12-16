<script lang="ts">
	import { Ellipsis } from 'lucide-svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { IconSize } from './icon.enum';

	let { size }: { size: IconSize } = $props();

	// Each contour needs the same sequence of SVG commands for smooth interpolation.
	const outlines = {
		order:
			'M13 2.25 L20 6.25 C20.67 6.62 21 7.2 21 8 L21 16 C21 16.8 20.67 17.38 20 17.75 L13 21.75 Q12 22.25 11 21.75 L4 17.75 C3.33 17.38 3 16.8 3 16 L3 8 C3 7.2 3.33 6.62 4 6.25 L11 2.25 C11.67 1.92 12.33 1.92 13 2.25',
		qr: 'M6 3 L7 3 C7.67 3 8 3.33 8 4 L8 7 C8 7.67 7.67 8 7 8 L6 8 Q5.5 8 5 8 L4 8 C3.33 8 3 7.67 3 7 L3 4 C3 3.33 3.33 3 4 3 L5 3 C5.33 3 5.67 3 6 3',
		cloud:
			'M15.7 10 L17.5 10 C20 10 22 12 22 14.5 L22 14.5 C22 17 20 19 17.5 19 L14 19 Q13 19 12 19 L9 19 C5.13 19 2 15.87 2 12 L2 12 C2 8.13 5.13 5 9 5 L9 5 C12.1 5 14.8 7 15.7 10',
		truck:
			'M8 4 L12 4 C13.33 4 14 4.67 14 6 L14 17 C14 17.67 14 18 14 18 L9 18 Q7 18 5 18 L3 18 C2.33 18 2 17.67 2 17 L2 6 C2 4.67 2.67 4 4 4 L7 4 C7.33 4 7.67 4 8 4'
	};

	// Hold each outline for one beat, then morph to the next over one beat.
	const frames = Object.values(outlines).flatMap((path) => [path, path]);
	const duration = `${frames.length * 450}ms`;
	const morph = [...frames, outlines.order].join(';');
	const easing = frames.map(() => '0.45 0 0.2 1').join(';');

	function detailTiming(icon: keyof typeof outlines) {
		const start = Object.keys(outlines).indexOf(icon) * 2;
		const end = start + 1;
		// The first icon fades back in at the end of the loop.
		const beats =
			start === 0
				? [0, end, end + 0.45, frames.length - 0.56, frames.length]
				: [0, start - 0.56, start, end, end + 0.45, frames.length];
		return beats.map((beat) => beat / frames.length).join(';');
	}
</script>

{#snippet fadeDetails(icon: keyof typeof outlines)}
	<animate
		attributeName="opacity"
		dur={duration}
		repeatCount="indefinite"
		values={icon === 'order' ? '1;1;0;0;1' : '0;0;1;1;0;0'}
		keyTimes={detailTiming(icon)}
	/>
{/snippet}

{#if prefersReducedMotion.current}
	<Ellipsis {size} aria-hidden="true" />
{:else}
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d={outlines.order}>
			<animate
				attributeName="d"
				dur={duration}
				repeatCount="indefinite"
				values={morph}
				calcMode="spline"
				keySplines={easing}
			/>
		</path>
		<g opacity="1">
			{@render fadeDetails('order')}
			<path d="M3.3 7 12 12 20.7 7 M12 12V22 M7.5 4.3 16.5 9.4" />
		</g>
		<g opacity="0">
			{@render fadeDetails('qr')}
			<rect x="16" y="3" width="5" height="5" rx="1" />
			<rect x="3" y="16" width="5" height="5" rx="1" />
			<path
				d="M21 16h-3q-2 0-2 2v3 M21 21v.01 M12 7v3q0 2-2 2H7 M3 12h.01 M12 3h.01 M12 16v.01 M16 12h1 M21 12v.01 M12 21v-1"
			/>
		</g>
		<g opacity="0">
			{@render fadeDetails('truck')}
			<path d="M14 8h3.5q.5 0 .8.4L22 13v4q0 1-1 1h-2 M14 18h1" />
			<g fill="white">
				<circle cx="7" cy="18" r="2" />
				<circle cx="17" cy="18" r="2" />
			</g>
		</g>
	</svg>
{/if}
