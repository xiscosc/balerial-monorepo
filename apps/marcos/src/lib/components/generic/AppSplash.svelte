<script lang="ts">
	import Icon from '@/components/generic/icon/Icon.svelte';
	import { IconSize, IconType } from '@/components/generic/icon/icon.enum';
	import { on } from 'svelte/events';
	import { prefersReducedMotion } from 'svelte/motion';

	let { headerLogo }: { headerLogo: HTMLElement | undefined } = $props();
	let finished = $state(false);
	let logoTarget = $state<{ centerY: number; scale: number }>();

	// The browser can finish loading before or after Svelte hydrates.
	function whenPageLoaded(callback: () => void) {
		if (document.readyState === 'complete') return callback();
		return on(window, 'load', callback, { once: true });
	}

	function prepareExit(splashLogo: HTMLElement) {
		if (prefersReducedMotion.current) {
			finished = true;
			return;
		}

		const logo = headerLogo;
		if (!logo) return;

		return whenPageLoaded(() => {
			const { top, height, width } = logo.getBoundingClientRect();
			logoTarget = { centerY: top + height / 2, scale: width / splashLogo.offsetWidth };
		});
	}

	function finishSplash(event: AnimationEvent) {
		if (event.target === event.currentTarget) finished = true;
	}
</script>

{#if !finished}
	<div
		class={[
			'splash fixed inset-0 z-[60] overflow-hidden bg-white motion-reduce:hidden print:hidden',
			{ exiting: logoTarget !== undefined }
		]}
		aria-hidden="true"
		onanimationend={finishSplash}
	>
		<div class="glow absolute inset-0"></div>
		<div
			class="mark absolute left-1/2"
			{@attach prepareExit}
			style:--center-y={`${logoTarget?.centerY ?? 0}px`}
			style:--header-scale={logoTarget?.scale}
		>
			<Icon type={IconType.LOGO} size={IconSize.XXXL} />
		</div>
	</div>
{/if}

<style>
	@media (scripting: none) {
		.splash {
			display: none;
		}
	}

	.splash.exiting {
		animation: reveal 0.8s ease-in-out both;
	}

	.glow {
		background: radial-gradient(
			ellipse 78% 39% at 50% 100%,
			#939392,
			#c4c4c3 38%,
			#eeeeed 65%,
			transparent
		);
		transform-origin: bottom;
		animation: glow 2.4s ease-in-out infinite alternate;
	}

	.exiting .glow {
		scale: 1.35 1.65;
		transition: scale 0.65s ease-out;
	}

	.glow::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse 52% 19% at 60% 100%, #939392 22%, transparent 95%),
			linear-gradient(to top, #adadac, #cdcdcc 9%, transparent 16%);
		animation: wave 1.8s ease-in-out infinite alternate;
	}

	.mark {
		top: var(--center-y);
		translate: -50% -50%;
		transform: translateY(calc(50dvh - var(--center-y)));
	}

	.exiting .mark {
		animation: dock 0.5s cubic-bezier(0.65, 0, 0.25, 1) forwards;
	}

	@keyframes dock {
		to {
			transform: scale(var(--header-scale));
		}
	}

	@keyframes glow {
		from {
			transform: translateX(-8%) scale(1.2, 0.74);
		}
		to {
			transform: translateX(8%) scale(1.2, 1.08);
		}
	}

	@keyframes wave {
		from {
			opacity: 0.2;
			transform: translateX(-6%) scaleX(1.15);
		}
		to {
			opacity: 1;
			transform: translateX(6%) scaleX(1.15);
		}
	}

	@keyframes reveal {
		40% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			visibility: hidden;
		}
	}
</style>
