<script lang="ts">
	// Zed's settings window on the way to llama.cpp (Zed, December 2026), in
	// screenshots cut out of its window: General, AI, the LLM providers list
	// scrolled down to llama.cpp, then llama.cpp's own page. The banner's
	// cursor clicks the spots laid over them.
	import zedAi from '$lib/assets/apps/zed-ai.webp';
	import zedGeneral from '$lib/assets/apps/zed-general.webp';
	import zedLlama from '$lib/assets/apps/zed-llama.webp';
	import zedProviders from '$lib/assets/apps/zed-providers.webp';
	import zedProvidersList from '$lib/assets/apps/zed-providers-list.webp';
	import { LANDING_HERO_ZED, type LandingHeroZedStage } from '$lib/constants';

	const { list, scrollMs, spots } = LANDING_HERO_ZED;

	let { stage = 'general' }: { stage?: LandingHeroZedStage } = $props();

	const percent = (fraction: number) => `${fraction * 100}%`;

	// The pages in the order the tour opens them, each over the ones before
	// it: a page shows once the tour has reached it, so the window is never
	// empty while the next one is drawn.
	const PAGES = ['general', 'ai', 'providers', 'llama'] as const;
	const reached = $derived(PAGES.indexOf(stage === 'scrolled' ? 'providers' : stage));
	const shown = (page: (typeof PAGES)[number]) => PAGES.indexOf(page) <= reached || undefined;
</script>

<!-- The screenshots load with the page, ready before the tour shows them. -->
<svelte:head>
	{#each [zedGeneral, zedAi, zedProviders, zedProvidersList, zedLlama] as href (href)}
		<link rel="preload" as="image" {href} />
	{/each}
</svelte:head>

<span class="zed relative h-[78%] max-w-full">
	<img
		src={zedGeneral}
		alt="Zed’s settings, open on General"
		decoding="sync"
		data-shown={shown('general')}
		class="page"
	/>
	<img src={zedAi} alt="Zed’s AI settings" decoding="sync" data-shown={shown('ai')} class="page" />
	<span data-shown={shown('providers')} class="page">
		<img
			src={zedProviders}
			alt="Zed’s LLM providers, llama.cpp among them"
			decoding="sync"
			class="size-full"
		/>
		<!-- The list itself, over the screenshot's: it scrolls down to where
		     the screenshot has it. -->
		<span
			class="absolute overflow-hidden"
			style:left={percent(list.left)}
			style:top={percent(list.top)}
			style:width={percent(list.width)}
			style:height={percent(list.height)}
		>
			<img
				src={zedProvidersList}
				alt=""
				decoding="sync"
				class="list w-full"
				style:--scroll-ms="{scrollMs}ms"
				style:translate={stage === 'scrolled' ? `0 -${percent(list.scroll)}` : undefined}
			/>
		</span>
	</span>
	<img
		src={zedLlama}
		alt="Zed’s llama.cpp provider settings"
		decoding="sync"
		data-shown={shown('llama')}
		class="page"
	/>
	{#each Object.entries(spots) as [name, [x, y]] (name)}
		<span class="{name} absolute" style:left={percent(x)} style:top={percent(y)}></span>
	{/each}
</span>

<style>
	/* The window, 1690 by 1410 in the screenshots. */
	.zed {
		aspect-ratio: 1690 / 1410;
		/* Zed's own background, to its window's corners (47px of 1690 by
		   1410), under the screenshots. */
		border-radius: calc(47 / 1690 * 100%) / calc(47 / 1410 * 100%);
		background: #0e1116;
		filter: drop-shadow(0 6px 14px rgb(0 0 0 / 0.3));
	}

	/* Its pages share the window, the latest on top. */
	.page {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.page:not([data-shown]) {
		visibility: hidden;
	}

	.list {
		transition: translate var(--scroll-ms) ease-in-out;
	}
</style>
