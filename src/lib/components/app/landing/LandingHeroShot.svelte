<script lang="ts" module>
	// The apps the hero's picture can show.
	const HeroApp = { MAC: 'mac', WINDOWS: 'windows' } as const;

	type HeroApp = (typeof HeroApp)[keyof typeof HeroApp];
</script>

<script lang="ts">
	import Logo from '../misc/Logo.svelte';
	import MacStatusIcon from '../misc/MacStatusIcon.svelte';
	import LandingHeroTerminal from './LandingHeroTerminal.svelte';
	import LandingMacOr from './LandingMacOr.svelte';
	import LandingMarker from './LandingMarker.svelte';
	import {
		MacMenu,
		type MacMenuPart,
		type MacMenuRow,
		ToggleGroup,
		WindowsTray,
		type WindowsTrayPart
	} from '@ggml-org/llama-ui';
	import { BatteryCharging, ChevronUp, Volume2, Wifi } from '@lucide/svelte';
	import appleIcon from '$lib/assets/apple-icon.svg?raw';
	import { logoFor } from '$lib/assets/logos';
	import windowsIcon from '$lib/assets/windows-icon.svg?raw';
	import {
		LANDING_HERO_MARKS,
		LANDING_HERO_UNVEIL,
		LANDING_MENU_INSTALLED,
		LANDING_MENU_RECOMMENDED,
		type LandingMenuModel
	} from '$lib/constants';

	// A callout's text, marker and part pulse all start on this step.
	const calloutStep = (n: number) =>
		step(LANDING_HERO_UNVEIL.callouts + (n - 1) * LANDING_HERO_UNVEIL.calloutGap);

	// The app shown to "other" visitors: moves "other" between the Mac and
	// Windows parts' `data-os-only`.
	let shown = $state<HeroApp>(HeroApp.MAC);
	const macOnly = $derived(shown === HeroApp.MAC ? 'mac other' : 'mac');
	const windowsOnly = $derived(shown === HeroApp.WINDOWS ? 'windows other' : 'windows');

	// After a switch, show the picture at once instead of replaying the opening.
	let switched = $state(false);
	const step = (n: number) => (switched ? 0 : n);

	function show(app: string) {
		// Pressing the selected item again yields no value; ignore it.
		if (app !== HeroApp.MAC && app !== HeroApp.WINDOWS) {
			return;
		}

		shown = app;
		switched = true;
	}

	const menuRow = (m: LandingMenuModel): MacMenuRow => ({
		active: m.loaded,
		logo: logoFor(m.brand),
		name: m.name,
		params: m.params,
		subtitle: m.size,
		vision: m.vision
	});
</script>

<!-- Markers undo the picture's zoom so they match the callouts' size. -->
{#snippet heroMark(part: MacMenuPart | WindowsTrayPart)}
	{@const mark = LANDING_HERO_MARKS[part]}
	{#if mark}
		<span
			data-callout={mark.n}
			style:--unveil-step={calloutStep(mark.n)}
			class="unveil rounded-full ring-2 ring-background [--unveil-transform:scale(0.4)] [zoom:calc(1/var(--hero-zoom,1))] {mark.side ===
			'left'
				? '-translate-x-1'
				: 'translate-x-1'}"><LandingMarker n={mark.n} /></span
		>
	{/if}
{/snippet}

<!-- 2. Hero shot: the Mac menu, the Windows tray flyout or, on Linux, a
     terminal, with numbered callouts. -->
<section class="pb-24">
	<!-- Linux's terminal is wider than the menus, so its two columns start at lg. -->
	<div
		style:--unveil-step={LANDING_HERO_UNVEIL.panel}
		style:--callout-step-1={calloutStep(1)}
		style:--callout-step-2={calloutStep(2)}
		style:--callout-step-3={calloutStep(3)}
		data-switched={switched || undefined}
		class="hero-panel grid unveil-fade grid-cols-1 gap-6 overflow-hidden rounded-2xl bg-(image:--gradient-day-sky) p-6 md:grid-cols-[1fr_auto] md:items-center md:gap-x-10 md:p-12 in-data-[os=linux]:md:max-lg:grid-cols-1 dark:bg-(image:--gradient-night-sky)"
	>
		<!-- App switcher for visitors offered both apps. -->
		<div data-os-only="other" class="order-first flex justify-center md:col-span-2">
			<ToggleGroup.Root aria-label="App shown" type="single" bind:value={() => shown, show}>
				<ToggleGroup.Item class="gap-2 px-3" value={HeroApp.MAC}>
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					<span class="mb-0.5 [&>svg]:size-3.5">{@html appleIcon}</span>
					Mac
				</ToggleGroup.Item>
				<ToggleGroup.Item class="gap-2 px-3" value={HeroApp.WINDOWS}>
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					<span class="[&>svg]:size-3.5">{@html windowsIcon}</span>
					Windows
				</ToggleGroup.Item>
			</ToggleGroup.Root>
		</div>

		<!-- macOS menu bar, as wide as the menu so the menu hangs from
		     Llama's item. Logo sizes itself from --logo-height. -->
		<div
			data-os-only={macOnly}
			aria-hidden="true"
			class="flex w-75 flex-col gap-2.5 justify-self-center [zoom:var(--hero-zoom,1)] max-sm:[--hero-zoom:0.92]"
		>
			<div
				style:--unveil-step={step(LANDING_HERO_UNVEIL.bar)}
				class="flex unveil-fade items-center justify-between text-xs font-medium text-foreground/85"
			>
				<!-- Llama's item; its highlight arrives with the menu. -->
				<span class="relative isolate flex h-[22px] items-center px-3">
					<span
						style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
						class="absolute inset-0 -z-10 unveil-fade rounded-full bg-white/20"
					></span>
					<Logo --logo-height="0.84rem" />
				</span>

				<MacStatusIcon name="sound" />
				<MacStatusIcon name="wifi" />
				<MacStatusIcon name="battery" />
				<MacStatusIcon name="spotlight" />
				<MacStatusIcon name="controlCenter" />

				<!-- The date only where there's room for it. -->
				<span>Wed <span class="max-sm:hidden">Sep 23&nbsp;</span>10:24</span>
			</div>

			<!-- Animate the menu itself: fading a wrapper breaks its backdrop blur. -->
			<div
				style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
				class="[--unveil-transform:var(--unveil-open)] *:origin-top-left *:unveil"
			>
				<MacMenu
					annotate={heroMark}
					installed={LANDING_MENU_INSTALLED.map(menuRow)}
					recommended={LANDING_MENU_RECOMMENDED.map(menuRow)}
				/>
			</div>
		</div>

		<!-- Windows flyout over the tray. 417px, as measured off the app;
		     zoomed to match the Mac menu's 300px (0.66 on phones). -->
		<div
			data-os-only={windowsOnly}
			aria-hidden="true"
			class="flex w-[417px] flex-col gap-3 justify-self-center [--hero-zoom:0.72] [zoom:var(--hero-zoom)] max-sm:[--hero-zoom:0.66]"
		>
			<div
				style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
				class="[--unveil-transform:var(--unveil-open)] *:origin-bottom-right *:unveil"
			>
				<WindowsTray annotate={heroMark} />
			</div>

			<!-- The tray; the mask fades it in so it reads as part of a taskbar. -->
			<div
				style:--unveil-step={step(LANDING_HERO_UNVEIL.bar)}
				class="flex h-12 unveil-fade items-center justify-end rounded-r-lg border border-l-0 border-white/10 bg-black/60 mask-[linear-gradient(to_right,transparent,black_45%)] px-1 font-['Segoe_UI_Variable_Text','Segoe_UI',system-ui,sans-serif] text-xs text-white/85 backdrop-blur-xl"
			>
				<span class="flex items-center gap-1">
					<ChevronUp class="mx-1 size-4" />
					<span class="relative isolate flex h-9 items-center px-2">
						<span
							style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
							class="absolute inset-0 -z-10 unveil-fade rounded-md bg-white/10"
						></span>
						<Logo --logo-height="0.75rem" />
					</span>
					<span class="flex h-9 items-center gap-2.5 rounded-md px-2">
						<Wifi class="size-4" />
						<Volume2 class="size-4" />
						<BatteryCharging class="size-4" />
					</span>
					<span class="flex flex-col items-end px-1 leading-4">
						<span>10:24 AM</span>
						<span>9/23/2026</span>
					</span>
				</span>
			</div>
		</div>

		<div
			data-os-only="linux"
			style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
			class="contents *:unveil"
		>
			<LandingHeroTerminal />
		</div>

		<!-- The callouts, numbered to match the markers. -->
		<ol
			class="flex max-w-md flex-col gap-8 md:order-first md:justify-self-center in-data-[os=linux]:md:max-lg:order-none"
		>
			<li style:--unveil-step={calloutStep(1)} class="flex unveil-fade gap-3">
				<LandingMarker n={1} />
				<span data-os-only={macOnly}>
					<span class="block text-base leading-6 font-semibold">Open chat</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						Chat with any model in your browser. Like ChatGPT, but on your <LandingMacOr
							other="computer"
						/>.
					</span>
				</span>
				<span data-os-only={windowsOnly}>
					<span class="block text-base leading-6 font-semibold">Chat with your models</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						Run one and chat, or press Alt + Space in any app. Like ChatGPT, but on your PC.
					</span>
				</span>
				<span data-os-only="linux">
					<span class="block text-base leading-6 font-semibold">A local API</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						One command runs the server. It speaks the OpenAI API, so coding agents, editors, and
						scripts just work.
					</span>
				</span>
			</li>
			<li style:--unveil-step={calloutStep(2)} class="flex unveil-fade gap-3">
				<LandingMarker n={2} />
				<span data-os-only="linux">
					<span class="block text-base leading-6 font-semibold">Chat in your browser</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						The server comes with a full chat UI. Like ChatGPT, but on your computer.
					</span>
				</span>
				<span data-os-only="mac windows other">
					<span class="block text-base leading-6 font-semibold">A local API</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						<span data-os-only={macOnly}>Your apps connect here.</span><span
							data-os-only={windowsOnly}>Llama runs the server for you.</span
						>
						It speaks the OpenAI API, so coding agents, editors, and scripts just work.
					</span>
				</span>
			</li>
			<li style:--unveil-step={calloutStep(3)} class="flex unveil-fade gap-3">
				<LandingMarker n={3} />
				<span data-os-only={macOnly}>
					<span class="block text-base leading-6 font-semibold">Recommended for your Mac</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						Models that fit your <LandingMacOr other="computer" />, one click to install. Llama
						picks the settings.
					</span>
				</span>
				<span data-os-only={windowsOnly}>
					<span class="block text-base leading-6 font-semibold">Good models to start with</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						Picks from llama.app’s catalog, one click to install. Or search all of Hugging Face.
					</span>
				</span>
				<span data-os-only="linux">
					<span class="block text-base leading-6 font-semibold">Or chat in your terminal</span>
					<span class="mt-1 block text-base leading-relaxed text-foreground/70">
						The other command starts a chat right where you typed it.
					</span>
				</span>
			</li>
		</ol>
	</div>
</section>

<!-- The part a callout points at swells as the callout arrives, from the
     marker's edge. -->
<style>
	@media (prefers-reduced-motion: no-preference) {
		.hero-panel :global(:has(> .mark.left > [data-callout])) {
			transform-origin: left center;
		}

		.hero-panel :global(:has(> .mark.right > [data-callout])) {
			transform-origin: right center;
		}

		.hero-panel :global(:has(> .mark > [data-callout='1'])) {
			animation: hero-swell var(--hero-swell-duration) var(--ease-out-quint)
				calc(var(--callout-step-1) * var(--unveil-stagger));
		}

		.hero-panel :global(:has(> .mark > [data-callout='2'])) {
			animation: hero-swell var(--hero-swell-duration) var(--ease-out-quint)
				calc(var(--callout-step-2) * var(--unveil-stagger));
		}

		.hero-panel :global(:has(> .mark > [data-callout='3'])) {
			animation: hero-swell var(--hero-swell-duration) var(--ease-out-quint)
				calc(var(--callout-step-3) * var(--unveil-stagger));
		}
	}

	/* Swell only during the page's opening. */
	:global(:root:is([data-navigated], [data-unveil-skipped]))
		.hero-panel
		:global(:has(> .mark > [data-callout])),
	.hero-panel[data-switched] :global(:has(> .mark > [data-callout])) {
		animation: none;
	}

	.hero-panel {
		--hero-swell-duration: 900ms;
		--hero-swell-scale: 1.06;
	}

	@keyframes hero-swell {
		40% {
			transform: scale(var(--hero-swell-scale));
		}
	}
</style>
