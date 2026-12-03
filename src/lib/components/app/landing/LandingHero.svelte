<script lang="ts">
	import IntroVideoButton from '../content/IntroVideoButton.svelte';
	import LandingCommand from './LandingCommand.svelte';
	import LandingDownloadButtons from './LandingDownloadButtons.svelte';
	import { Badge, Button } from '@ggml-org/llama-ui';
	import { ArrowUpRight } from '@lucide/svelte';
	import { LANDING_HERO_UNVEIL, LANDING_SH_INSTALL, WINDOWS_REPO_URL } from '$lib/constants';
</script>

<!-- 1. Hero. Arrival order is in LANDING_HERO_UNVEIL. -->
<section class="flex flex-col items-center gap-7 pt-10 pb-12 text-center md:pt-14">
	<Badge
		style="--unveil-step: {LANDING_HERO_UNVEIL.badge}"
		variant="secondary"
		class="unveil rounded-full px-3 py-1"
	>
		By the
		<a
			href="https://github.com/ggml-org/llama.cpp"
			target="_blank"
			rel="noreferrer"
			class="underline">llama.cpp</a
		> team and Hugging Face
	</Badge>

	<!-- 2.5rem on phones: at 48px the headline wraps to three lines. -->
	<h1
		class="text-[2.5rem] leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:text-6xl md:text-7xl"
	>
		<span style:--unveil-step={LANDING_HERO_UNVEIL.headline} class="block unveil-fade"
			>Your AI.</span
		>
		<span style:--unveil-step={LANDING_HERO_UNVEIL.headlineEnd} class="block unveil-fade"
			>On your computer.</span
		>
	</h1>

	<!-- `contents`, so its items stay flex children of the section. -->
	<div class="hero-rest contents">
		<p
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			class="max-w-3xl unveil-fade text-lg leading-relaxed text-balance md:text-xl"
		>
			<span data-os-only="mac">
				Llama is a tiny menu bar app that runs the latest open models on your Mac.
			</span>
			<span data-os-only="windows">
				Llama is a system tray app that runs the latest open models on your PC.
			</span>
			<span data-os-only="other">
				Llama is an app for Mac and Windows that runs the latest open models on your computer.
			</span>
			<span data-os-only="linux">Llama runs the latest open models on your computer.</span>
			Chat with them, or use them in your other apps.
		</p>

		<!-- No Linux app: the CLI install below replaces this row there. -->
		<div
			data-os-only="mac windows other"
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			class="flex unveil-fade flex-col items-center gap-3 sm:flex-row"
		>
			<LandingDownloadButtons />

			<!-- The video shows the Mac app, so Windows gets the repo link instead. -->
			<IntroVideoButton os="mac other" />
			<Button
				data-os-only="windows"
				href={WINDOWS_REPO_URL}
				target="_blank"
				rel="noreferrer"
				size="lg"
				variant="outline"
			>
				View on GitHub
				<ArrowUpRight class="size-4" />
			</Button>
		</div>

		<!-- Linux's stand-in for the download buttons. -->
		<div
			data-os-only="linux"
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			class="w-fit max-w-full unveil-fade text-left"
		>
			<LandingCommand text={LANDING_SH_INSTALL} />
		</div>

		<!-- The size is the Mac app's, so it's shown only there. -->
		<p
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			class="-mt-3 unveil-fade text-sm text-muted-foreground"
		>
			<span data-os-only="mac">1 MB download ·</span>
			Free · Open source · Works offline
		</p>

		<!-- Other Linux install options. -->
		<p
			data-os-only="linux"
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			class="-mt-5 unveil-fade text-sm text-muted-foreground"
		>
			Or use a
			<a
				href="https://github.com/ggml-org/llama.cpp/blob/master/docs/install.md"
				target="_blank"
				rel="noreferrer"
				class="font-medium underline">package manager</a
			>, or
			<a
				href="https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md"
				target="_blank"
				rel="noreferrer"
				class="font-medium underline">build from source</a
			>.
		</p>
	</div>
</section>

<style>
	/* The text under the headline fades in quicker than the rest of the page. */
	.hero-rest {
		--unveil-duration: 450ms;
	}

	:global(:root[data-navigated]) .hero-rest {
		--unveil-duration: 0ms;
	}

	/* After skipping the opening, use the page's pace. */
	:global(:root[data-unveil-skipped]) .hero-rest {
		--unveil-duration: inherit;
	}
</style>
