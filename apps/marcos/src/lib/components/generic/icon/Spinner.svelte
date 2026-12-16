<script lang="ts">
	import { Ellipsis } from 'lucide-svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { IconSize } from './icon.enum';

	let { size }: { size: IconSize } = $props();

	// Each contour needs the same sequence of SVG commands for smooth interpolation.
	const outlines = {
		order:
			'M13 2.25 L20 6.25 Q21 6.8 21 8 L21 16 Q21 17.2 20 17.75 L13 21.75 Q12 22.25 11 21.75 L4 17.75 Q3 17.2 3 16 L3 8 Q3 6.8 4 6.25 L11 2.25 Q12 1.75 13 2.25',
		quote:
			'M16 4 L18 4 Q20 4 20 6 L20 20 Q20 22 18 22 L13 22 Q12 22 11 22 L6 22 Q4 22 4 20 L4 6 Q4 4 6 4 L8 4 Q8 4 8 4',
		note: 'M14 2 L19.4 7.4 Q20 8 20 9 L20 20 Q20 22 18 22 L13 22 Q12 22 11 22 L6 22 Q4 22 4 20 L4 4 Q4 2 6 2 L13 2 Q14 2 14 2',
		qr: 'M6 3 L7 3 Q8 3 8 4 L8 7 Q8 8 7 8 L6 8 Q5.5 8 5 8 L4 8 Q3 8 3 7 L3 4 Q3 3 4 3 L5 3 Q5.5 3 6 3',
		list: 'M6 4 L8 4 Q9 4 9 5 L9 9 Q9 10 8 10 L7 10 Q6 10 5 10 L4 10 Q3 10 3 9 L3 5 Q3 4 4 4 L5 4 Q5.5 4 6 4',
		truck:
			'M8 4 L12 4 Q14 4 14 6 L14 17 Q14 18 14 18 L9 18 Q7 18 5 18 L3 18 Q2 18 2 17 L2 6 Q2 4 4 4 L7 4 Q7.5 4 8 4'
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
			{@render fadeDetails('quote')}
			<rect x="8" y="2" width="8" height="4" rx="1" />
			<path d="M8 11h0.01 M12 11h4 M8 16h0.01 M12 16h4" />
		</g>
		<g opacity="0">
			{@render fadeDetails('note')}
			<path d="M14 2v5q0 1 1 1h4.8 M9 15h6 M12 12v6" />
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
			{@render fadeDetails('list')}
			<path d="M13 5h8 M13 12h8 M13 19h8 M3 17l2 2 4-4" />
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
