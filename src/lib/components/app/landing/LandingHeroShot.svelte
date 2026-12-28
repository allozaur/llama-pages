<script lang="ts" module>
	// The apps the hero's picture can show.
	const HeroApp = { MAC: 'mac', WINDOWS: 'windows' } as const;

	type HeroApp = (typeof HeroApp)[keyof typeof HeroApp];
</script>

<script lang="ts">
	import Logo from '../misc/Logo.svelte';
	import MacStatusIcon from '../misc/MacStatusIcon.svelte';
	import LandingHeroAppPicture from './LandingHeroAppPicture.svelte';
	import LandingHeroChat from './LandingHeroChat.svelte';
	import LandingHeroCursor, { type HeroCursor } from './LandingHeroCursor.svelte';
	import LandingHeroReplay from './LandingHeroReplay.svelte';
	import LandingHeroTerminal from './LandingHeroTerminal.svelte';
	import {
		Button,
		MacMenu,
		type MacMenuPart,
		type MacMenuRow,
		ToggleGroup,
		WindowsTray,
		type WindowsTrayEntry,
		type WindowsTrayModel,
		type WindowsTrayPart
	} from '@ggml-org/llama-ui';
	import {
		BatteryCharging,
		ChevronLeft,
		ChevronRight,
		ChevronUp,
		Volume2,
		Wifi
	} from '@lucide/svelte';
	import appleIcon from '$lib/assets/apple-icon.svg?raw';
	import { logoFor } from '$lib/assets/logos';
	import windowsIcon from '$lib/assets/windows-icon.svg?raw';
	import {
		LANDING_CLIENTS,
		LANDING_HERO_CHAPTERS,
		LANDING_HERO_CHAT_STORIES,
		LANDING_HERO_HERMES,
		LANDING_HERO_HUB,
		LANDING_HERO_HUB_MODEL,
		LANDING_HERO_HUB_REPO,
		LANDING_HERO_MARKS,
		LANDING_HERO_STORY,
		LANDING_HERO_UNVEIL,
		LANDING_HERO_ZED,
		LANDING_MENU_INSTALLED,
		LANDING_MENU_RECOMMENDED,
		LANDING_TRAY_MORE,
		type LandingCatalogModel,
		type LandingHeroHermesStage,
		type LandingHeroHubStep,
		type LandingHeroZedStage,
		type LandingMenuModel
	} from '$lib/constants';
	import { type Snippet, tick, untrack } from 'svelte';

	interface Props {
		/** The story's chapter shown, as a section of its own under the hero;
		 *  none for the hero itself. */
		index?: number;
		/** The setup scene's card: a model's settings as Llama picks them. */
		setup?: Snippet;
		/** The light scene's cards, the last under the other two. */
		light?: Snippet;
	}

	let { index, light, setup }: Props = $props();

	const told = $derived(index === undefined ? null : LANDING_HERO_CHAPTERS[index]);
	// Every other chapter, from the first, has its scene on the left and its text on the right.
	const flipped = $derived(index !== undefined && index % 2 === 0);

	// A callout's text, marker and part pulse all start on this step.
	const calloutStep = (n: number) =>
		step(LANDING_HERO_UNVEIL.callouts + (n - 1) * LANDING_HERO_UNVEIL.calloutGap);

	// The point (a callout and its markers, by number) under the pointer:
	// the others dim. Where the story shows, a click scrolls to its chapter.
	let pointed = $state<number | null>(null);
	let storied = $state(false);
	const dimmed = (n: number) => (storied && pointed !== null && pointed !== n ? '' : undefined);

	function pick(n: number) {
		if (storied) {
			steering = true;
			document
				.getElementById(LANDING_HERO_CHAPTERS[n - 1].hash)
				?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}
	}

	// The app shown to "other" visitors: moves "other" between the Mac and
	// Windows parts' `data-os-only`.
	let shown = $state<HeroApp>(HeroApp.MAC);
	const macOnly = $derived(shown === HeroApp.MAC ? 'mac other' : 'mac');
	const windowsOnly = $derived(shown === HeroApp.WINDOWS ? 'windows other' : 'windows');

	// After a switch, show the picture at once instead of replaying the opening.
	let switched = $state(false);
	const step = (n: number) => (switched ? 0 : n);

	// Linux's step numbers shown in the terminal so far; null shows every step.
	let terminalMarks = $state<number[] | null>(null);
	const waiting = (n: number) => (terminalMarks && !terminalMarks.includes(n) ? '' : undefined);

	// The story, under the hero: LANDING_HERO_CHAPTERS, a section each, its
	// text on a third of the banner (`flipped`: the right) and its scene on the rest, which plays
	// while the section is in view. `track` is the hero's banner, for the
	// header (placeHeader).
	let track: HTMLElement | undefined = $state();
	let chapterText: HTMLElement | undefined = $state();
	let inView = $state(false);

	let panel: HTMLElement | undefined = $state();
	// The story's cursor, placed in the banner.
	let cursor = $state<HeroCursor>({ move: 0, pressed: false, shown: false, x: 0, y: 0 });
	// The chapter whose cursor tour is playing, and where each tour has got.
	type Tour = 'chat' | 'hermes' | 'hub' | 'zed';
	let tour = $state<Tour | null>(null);
	// The tours the page has scrolled away from: each plays once, and shows
	// its last frame from then on.
	let played = $state<Record<Tour, boolean>>({
		chat: false,
		hermes: false,
		hub: false,
		zed: false
	});
	let tourTimers: ReturnType<typeof setTimeout>[] = [];
	// Runs `run` in `ms`, unless the tour stops first.
	const at = (ms: number, run: () => void) => tourTimers.push(setTimeout(run, ms));
	let chatOpen = $state(false);
	// The chat's story, and whether its exchange shows whole or plays.
	let chatStory = $state(0);
	let chatWhole = $state(false);
	let hubStep = $state<LandingHeroHubStep>('page');
	let hermesStage = $state<LandingHeroHermesStage>('setup');
	let zedStage = $state<LandingHeroZedStage>('general');
	// The model's download in Llama's menu, as the app shows it: estimating,
	// then so much of it at a speed, then verifying, then installed.
	type DownloadStage = 'estimating' | 'downloading' | 'verifying' | 'done';
	let stage = $state<DownloadStage>('estimating');
	let downloaded = $state(0);
	// Whether Llama's item shows the download's check, for a while once done.
	let checked = $state(false);
	let speed = $state(0);
	// Once Llama has the model from the Hub, its menu lists it under Installed,
	// last, downloading, and its menu bar item shows the download.
	const fetching = $derived(hubStep === 'download' || hubStep === 'progress');
	const HUB_MODEL = LANDING_HERO_HUB_MODEL;
	const HUB_GB = parseFloat(HUB_MODEL.size);
	const gigabytes = (gb: number) =>
		gb < 1 ? `${Math.round(gb * 1000)} MB` : `${gb.toFixed(1)} GB`;
	const downloadSubtitle = $derived(
		stage === 'estimating'
			? 'estimating…'
			: stage === 'downloading'
				? `${gigabytes(downloaded * HUB_GB)} of ${HUB_MODEL.size} · ${speed} MB/s`
				: `${HUB_MODEL.size} of ${HUB_MODEL.size} · Verifying…`
	);
	const menuInstalled = $derived(
		fetching
			? [
					...LANDING_MENU_INSTALLED.map(menuRow),
					stage === 'done'
						? menuRow(HUB_MODEL)
						: { ...menuRow(HUB_MODEL), subtitle: downloadSubtitle }
				]
			: LANDING_MENU_INSTALLED.map(menuRow)
	);

	// Llama's item: muted unless a model is loaded, badged with the download
	// as it runs, then with a check.
	const anyLoaded = LANDING_MENU_INSTALLED.some((m) => m.loaded);
	const badge = $derived<'download' | 'done' | null>(
		!fetching ? null : stage !== 'done' ? 'download' : checked ? 'done' : null
	);
	const BADGE_PATHS = { done: 'M4.5 8.3 7 10.8l4.5-5', download: 'M8 4v7M5 8.5 8 11.5l3-3' };

	// Marks the downloading row, for its dimmed logo and pause button.
	$effect(() => {
		const marked = fetching && stage !== 'done' ? stage : null;

		tick().then(() => {
			for (const row of panel?.querySelectorAll<HTMLElement>('.mac-menu .row.model') ?? []) {
				const mine =
					row.querySelector('.title')?.firstChild?.textContent?.trim() === HUB_MODEL.name;

				if (mine && marked) {
					row.dataset.download = marked;
				} else {
					delete row.dataset.download;
				}
			}
		});
	});

	const scene = $derived(told?.scene ?? 'menu');
	// The apps in the API scene.
	const API_APPS = LANDING_CLIENTS.flatMap((client) => client.apps ?? []);
	// The one pictured, by its place among them.
	let apiApp = $state(0);
	// The next app, or the one before, round and round.
	const turnApp = (by: 1 | -1) => (apiApp = (apiApp + by + API_APPS.length) % API_APPS.length);
	// The widest of the apps' artworks, measured: the chevrons sit beside it.
	let apps: HTMLElement | undefined = $state();
	let widest = $state(0);

	$effect(() => {
		const artworks = [...(apps?.querySelectorAll<HTMLElement>('.picture > :first-child') ?? [])];
		const observer = new ResizeObserver(
			() => (widest = Math.max(...artworks.map((art) => art.offsetWidth)))
		);

		artworks.forEach((art) => observer.observe(art));

		return () => observer.disconnect();
	});
	// The apps the cursor tours, and their tours.
	const APP_TOURS: Record<string, Tour> = { Hermes: 'hermes', Zed: 'zed' };
	// Pi plays its own setup, again each time this counts up.
	let piRun = $state(0);

	// How often the download's progress moves on.
	const PROGRESS_TICK_MS = 100;
	const SECOND_MS = 1000;

	// Where the story shows, as app.css has it: with motion allowed, on a Mac,
	// and on phones (below md), which tell as "other".
	const MOTION_MEDIA = '(prefers-reduced-motion: no-preference)';
	const MD_MEDIA = '(min-width: 48rem)';

	const storyShows = () => {
		const { os } = document.documentElement.dataset;

		return (
			matchMedia(MOTION_MEDIA).matches &&
			(os === 'mac' || (os === 'other' && !matchMedia(MD_MEDIA).matches))
		);
	};
	// The site's header (+layout.svelte, app.css): it scrolls away as ever,
	// then from the hero's banner down to the page's end it slides back in
	// whenever the page is scrolled up, and stays up to the top.
	const HEADER = '.site-header-bar';
	let lastY = 0;
	let headerShown = false;
	// A scroll of the page's own making, till the visitor scrolls again.
	let steering = false;

	function placeHeader(top: number | null) {
		const { dataset, style } = document.documentElement;

		if (top === null) {
			delete dataset.storyHeader;
			style.removeProperty('--header-shift');

			return;
		}

		if (!steering && scrollY !== lastY) {
			headerShown = scrollY < lastY && (top <= 0 || headerShown);
		}

		lastY = scrollY;

		const height = document.querySelector<HTMLElement>(HEADER)?.offsetHeight ?? 0;

		dataset.storyHeader = headerShown ? 'shown' : scrollY > height ? 'hidden' : 'flow';
		style.setProperty('--header-shift', `${-scrollY}px`);
	}

	$effect(() => () => placeHeader(null));

	function follow() {
		storied = storyShows();

		// The hero places the header; a chapter plays its tour while in view,
		// and shows how it ended when back in view.
		if (!told) {
			placeHeader(storied && track ? Math.round(track.getBoundingClientRect().top) : null);

			return;
		}

		const here = storied && inView ? told.scene : null;
		const app = here === 'apps' ? (APP_TOURS[API_APPS[apiApp].name] ?? null) : null;
		const wanted = here === 'chat' || here === 'hub' ? here : app;

		if (wanted !== tour) {
			stopTour();

			if (wanted && played[wanted]) {
				finish(wanted);
			} else if (wanted) {
				TOURS[wanted]();
			}
		}
	}

	$effect(() => {
		if (!chapterText || !panel) {
			return;
		}

		// Start when the text enters, but let the artwork keep playing below it on phones.
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (entry.target === chapterText && entry.isIntersecting) {
					inView = true;
				} else if (entry.target === panel && !entry.isIntersecting) {
					inView = false;
				}
			}

			untrack(follow);
		});

		observer.observe(chapterText);
		observer.observe(panel);

		return () => observer.disconnect();
	});

	// Where `target` (a selector) is in the banner, at its middle.
	function locate(target: string) {
		const box = panel?.querySelector(target)?.getBoundingClientRect();
		const bounds = panel?.getBoundingClientRect();

		return box && bounds
			? { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top }
			: null;
	}

	// The cursor shows at the banner's right edge, below `target`.
	function enter(target: string) {
		const to = locate(target);

		if (to && panel) {
			const y = to.y + LANDING_HERO_STORY.cursorRise;

			cursor = { move: 0, pressed: false, shown: true, x: panel.offsetWidth, y };
		}
	}

	// The cursor glides to `target` over `ms`.
	function glide(target: string, ms: number) {
		const to = locate(target);

		if (to) {
			cursor = { ...cursor, move: ms, pressed: false, ...to };
		}
	}

	// A tour's step: after `wait`, the cursor glides to `target` over `move`,
	// runs `arrive`, rests `rest`, and clicks it, which runs `click`.
	interface TourStep {
		arrive?: () => void;
		click: () => void;
		move: number;
		rest?: number;
		target: string;
		wait?: number;
	}

	// Plays a chapter's tour from `start`: the cursor comes in, takes each
	// step, then leaves. Returns when it made its last click.
	function play(name: Tour, start: number, steps: TourStep[]) {
		const { cursorLingerMs, enterMs } = LANDING_HERO_STORY;

		let time = start;

		tour = name;
		at(time, () => enter(steps[0].target));
		time += enterMs;
		for (const step of steps) {
			time += step.wait ?? 0;
			at(time, () => glide(step.target, step.move));
			time += step.move;

			if (step.arrive) {
				at(time, step.arrive);
			}

			time += step.rest ?? 0;
			at(time, () => {
				cursor.pressed = true;
				step.click();
			});
		}
		at(time + cursorLingerMs, () => (cursor.shown = false));

		return time;
	}

	// The chat's tour: the window is open from the start, and its exchange plays.
	function playChat() {
		tour = 'chat';
		chatOpen = true;
	}

	// The models' tour: Use this model, then Llama under Local Apps, which
	// starts the download, then Llama's item in the menu bar, which shows it.
	function playHub() {
		const {
			hoverMs,
			iconMoveMs,
			iconPause,
			menuPause,
			pickMoveMs,
			progressMs,
			start,
			useMoveMs,
			zoomMs
		} = LANDING_HERO_HUB;

		at(start, () => (hubStep = 'zoom'));
		const picked = play('hub', start + zoomMs, [
			{
				click: () => (hubStep = 'menu'),
				move: useMoveMs,
				target: '.hub-use'
			},
			{
				arrive: () => (hubStep = 'hover'),
				click: () => (hubStep = 'download'),
				move: pickMoveMs,
				rest: hoverMs,
				target: '.hub-pick',
				wait: menuPause
			},
			{
				click: () => (hubStep = 'progress'),
				move: iconMoveMs,
				target: '.llama-glyph',
				wait: iconPause
			}
		]);
		// Llama's menu is open on the download: estimating, downloading a
		// step a frame, verifying, installed.
		const { doneMs, estimateMs, speeds, verifyMs } = LANDING_HERO_HUB;
		const from = picked + estimateMs;

		for (let ms = 0; ms <= progressMs; ms += PROGRESS_TICK_MS) {
			at(from + ms, () => {
				stage = 'downloading';
				downloaded = ms / progressMs;
				speed = speeds[Math.floor(ms / SECOND_MS) % speeds.length];
			});
		}
		at(from + progressMs, () => (stage = 'verifying'));
		at(from + progressMs + verifyMs, () => {
			stage = 'done';
			checked = true;
		});
		at(from + progressMs + verifyMs + doneMs, () => (checked = false));
	}

	// Hermes's tour in the API scene: Let me choose on its setup card, then
	// Turn on for the llama.cpp runtime it found.
	function playHermes() {
		const { moveMs, pause, start } = LANDING_HERO_HERMES;

		play('hermes', start, [
			{ click: () => (hermesStage = 'ready'), move: moveMs, target: '.hermes .choose' },
			{
				click: () => (hermesStage = 'running'),
				move: moveMs,
				target: '.hermes .start',
				wait: pause
			}
		]);
	}

	// Zed's tour in the API scene: AI in its settings, LLM Providers'
	// Configure, the list scrolled down to llama.cpp, and its Configure.
	function playZed() {
		const { moveMs, pause, scrollMs, start } = LANDING_HERO_ZED;

		play('zed', start, [
			{ click: () => (zedStage = 'ai'), move: moveMs, target: '.zed .ai' },
			{
				click: () => {
					zedStage = 'providers';
					at(pause, () => (zedStage = 'scrolled'));
				},
				move: moveMs,
				target: '.zed .providers',
				wait: pause
			},
			{
				click: () => (zedStage = 'llama'),
				move: moveMs,
				target: '.zed .configure',
				wait: pause + scrollMs
			}
		]);
	}

	const TOURS: Record<Tour, () => void> = {
		chat: playChat,
		hermes: playHermes,
		hub: playHub,
		zed: playZed
	};

	// Plays a story's exchange in the chat, from its start.
	function pickStory(index: number) {
		chatStory = index;
		chatWhole = false;
	}

	function replayHub() {
		inView = true;
		stopTour();
		played.hub = false;
		hubStep = 'page';
		stage = 'estimating';
		downloaded = 0;
		checked = false;
		follow();
	}

	function replayApp() {
		inView = true;
		const app = APP_TOURS[API_APPS[apiApp].name];

		if (!app) {
			piRun++;

			return;
		}

		stopTour();
		played[app] = false;
		hermesStage = 'setup';
		zedStage = 'general';
		follow();
	}

	// A tour's last frame, with no cursor: the chat open on its exchange,
	// Hermes's runtime running, Zed on llama.cpp's page, or Llama's menu open
	// on the model it downloaded.
	function finish(name: Tour) {
		tour = name;

		if (name === 'chat') {
			chatOpen = true;
			chatWhole = true;
		} else if (name === 'hub') {
			hubStep = 'progress';
			stage = 'done';
			downloaded = 1;
		} else {
			endApp(name);
		}
	}

	// An app's screen as its tour leaves it.
	function endApp(name: Tour | null) {
		if (name === 'hermes') {
			hermesStage = 'running';
		} else if (name === 'zed') {
			zedStage = 'llama';
		}
	}

	// Stops a tour at once: the menu is back, the chat empty, the model's page
	// as it was, and the cursor fades where it is.
	function stopTour() {
		if (tour) {
			played[tour] = true;
		}

		tourTimers.forEach(clearTimeout);
		tourTimers = [];
		cursor = { ...cursor, move: 0, pressed: false, shown: false };

		// A tour left part way shows how it ends, and stays so.
		if (tour) {
			finish(tour);
		}

		tour = null;
	}

	// Picking an app in the API scene starts or stops its tour.
	$effect(() => {
		void apiApp;
		untrack(follow);
	});

	// Once the track is there; untracked, as following writes what it reads.
	$effect(() => {
		void track;
		untrack(follow);
	});

	function show(app: string) {
		// Pressing the selected item again yields no value; ignore it.
		if (app !== HeroApp.MAC && app !== HeroApp.WINDOWS) {
			return;
		}

		shown = app;
		switched = true;
	}

	function menuRow(m: LandingMenuModel): MacMenuRow {
		return {
			active: m.loaded,
			audio: m.audio,
			logo: logoFor(m.brand),
			name: m.name,
			params: m.params,
			quant: m.quant,
			subtitle: m.ctx ? `${m.size}  ∣  ${m.ctx} ctx` : m.size,
			tags: m.tags,
			vision: m.vision
		};
	}

	const trayModel = (m: LandingMenuModel): WindowsTrayModel => ({
		name: m.name,
		size: m.size,
		tags: [m.params, m.quant, ...(m.tags ?? [])],
		vision: m.vision
	});

	// The tray puts these logos on a white plate, as the app does.
	const TRAY_PLATES: Record<string, WindowsTrayEntry['plate']> = {
		'Liquid AI': 'round',
		Meta: 'square'
	};

	const trayEntry = (m: LandingCatalogModel): WindowsTrayEntry => ({
		about: m.about ?? '',
		logo: logoFor(m.brand),
		name: m.name,
		plate: TRAY_PLATES[m.brand],
		sizes: m.params
	});
</script>

<svelte:window
	onscroll={follow}
	onresize={follow}
	onkeydown={() => (steering = false)}
	onwheel={() => (steering = false)}
	ontouchmove={() => (steering = false)}
/>

<!-- Markers undo the picture's zoom so they match the callouts' size. Like
     their callouts, they dim the other points when pointed at, and open
     their chapter of the story. -->
{#snippet heroMark(part: MacMenuPart | WindowsTrayPart)}
	{@const mark = LANDING_HERO_MARKS[part]}
	{#if mark}
		<span
			role="presentation"
			data-dim={dimmed(mark.n)}
			onpointerenter={() => (pointed = mark.n)}
			onpointerleave={() => (pointed = null)}
			onclick={() => pick(mark.n)}
			style:--unveil-step={calloutStep(mark.n)}
			class="callout-mark step-marker unveil-fade ring-2 ring-background [zoom:calc(1/var(--hero-zoom,1))] {mark.side ===
			'left'
				? '-translate-x-1'
				: 'translate-x-1'}">{mark.n}</span
		>
	{/if}
{/snippet}

<!-- A callout: its number and its words. Where the story shows, a button
     that opens its chapter, and pointing at it dims the others. -->
{#snippet callout(n: number, words: Snippet)}
	<li data-waiting={waiting(n)} style:--unveil-step={calloutStep(n)} class="unveil-fade">
		<svelte:element
			this={storied ? 'button' : 'div'}
			type={storied ? 'button' : undefined}
			role={storied ? 'button' : 'presentation'}
			data-dim={dimmed(n)}
			onpointerenter={() => (pointed = n)}
			onpointerleave={() => (pointed = null)}
			onclick={() => pick(n)}
			class="callout flex gap-3 text-left"
		>
			<span class="step-marker">{n}</span>
			{@render words()}
		</svelte:element>
	</li>
{/snippet}

<!-- A callout's words for the visitors `os` names: a title over a muted line. -->
{#snippet text(os: string, title: string, body: string | Snippet)}
	<span data-os-only={os}>
		<span class="block text-base leading-6 font-semibold">{title}</span>
		<span class="mt-1 block text-base leading-relaxed text-foreground/70"
			>{#if typeof body === 'string'}{body}{:else}{@render body()}{/if}</span
		>
	</span>
{/snippet}

<!-- "Mac" for Mac visitors, "computer" for everyone else. -->
{#snippet macOr()}<span data-os-only="mac">Mac</span><span data-os-only="windows linux other"
		>computer</span
	>{/snippet}

<!-- 2. Hero shot: the Mac menu, the Windows tray flyout or, on Linux, a
     terminal, with numbered callouts. Or, with `index`, a chapter of the
     story under it, where the story shows (`in-story`, app.css). -->
<section id={told?.hash} class={told ? 'in-story scroll-mt-24 py-8' : 'pb-14 md:pb-24'}>
	<!-- Linux's terminal is wider than the menus, so its two columns start at lg.
	     One height for every OS: the Mac and Windows pictures, the tallest, get less padding.
	     Linux's wider padding on the left puts its steps where the menus' sit. -->
	<div bind:this={track}>
		<div
			bind:this={panel}
			style:--unveil-step={LANDING_HERO_UNVEIL.rest}
			data-switched={switched || undefined}
			data-scene={scene}
			data-hub={hubStep}
			class="hero-panel @container relative grid {told
				? `px-0 max-md:grid-rows-[auto_auto] md:h-[min(40rem,100dvh-10rem)] md:px-6 ${flipped ? '[--scene-l:0px] [--scene-r:calc(100%/3+4rem)] md:pr-[calc(100%/3+4.5rem)]' : '[--scene-l:calc(100%/3+4rem)] [--scene-r:0px] md:pr-2'}`
				: 'overflow-hidden rounded-2xl bg-(image:--gradient-day-sky) dark:bg-(image:--gradient-night-sky)'} unveil-fade grid-cols-1 gap-6 p-6 md:min-h-136 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-x-10 md:p-12 in-data-[os=mac]:md:py-7 in-data-[os=windows]:md:py-7 in-data-[os=linux]:md:max-lg:grid-cols-1 in-data-[os=linux]:xl:pl-34"
		>
			<!-- The chapter's text, in a third of the banner: the left, or the right
			     when `flipped`; over the scene on phones. -->
			{#if told}
				<div
					bind:this={chapterText}
					class={[
						'z-1 flex flex-col gap-4 *:max-w-md md:absolute md:top-1/2 md:w-1/3 md:-translate-y-1/2',
						flipped ? 'md:right-0 md:pl-8' : 'md:left-0 md:pr-8'
					]}
				>
					{#if told.kicker}<p class="figure-kicker">{told.kicker}</p>{/if}
					<!-- With words around it, only the title stands out: bold, in the
					     foreground, the rest muted. -->
					{#if told.lead || told.like}
						<h2 class="text-3xl leading-tight tracking-tight text-muted-foreground">
							{#if told.lead}{told.lead}{/if}
							<span class="font-bold text-foreground">{told.title}</span>
							{#if told.like}{told.like}{/if}
						</h2>
					{:else}
						<h2 class="text-3xl leading-tight font-semibold tracking-tight">{told.title}</h2>
					{/if}
					<p class="text-base leading-relaxed text-pretty md:text-lg">{told.body}</p>
				</div>
			{/if}

			<!-- App switcher for visitors offered both apps. -->
			{#if !told}
				<div
					data-os-only="other"
					class="app-switcher order-first flex justify-center md:col-span-2"
				>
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
			{/if}

			<!-- macOS menu bar; the menu hangs from Llama's item, its first. As
			     wide as the menu below lg; from lg, every item with one gap, so
			     the bar runs on past the menu. Logo sizes itself from
			     --logo-height. -->
			{#if !told || told.scene === 'hub'}
				<div
					data-os-only={macOnly}
					aria-hidden="true"
					style:--hero-zoom={told ? LANDING_HERO_STORY.zoom : undefined}
					class="mac-picture {told
						? 'pointer-events-none col-start-1 row-start-2 md:col-start-2 md:row-start-auto'
						: ''} flex w-75 flex-col gap-2.5 justify-self-center [zoom:var(--hero-zoom,1)] max-sm:[--hero-zoom:0.92] md:self-start lg:w-max"
				>
					<div
						style:--unveil-step={step(LANDING_HERO_UNVEIL.rest)}
						class="menu-strip flex unveil-fade items-center justify-between text-xs font-medium text-foreground/85 lg:justify-start lg:gap-4.5"
					>
						<!-- Llama's item; its highlight arrives with the menu. -->
						<span class="relative isolate flex h-[22px] items-center px-3">
							<span
								style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
								class="menu-highlight absolute inset-0 -z-10 unveil-fade rounded-full bg-white/20"
							></span>
							<!-- Llama's icon, as the app draws it: muted with no model loaded,
							     and a badge (a download, or its check) cut into its corner. -->
							<span
								data-muted={!anyLoaded || undefined}
								data-badge={badge ?? undefined}
								class="llama-glyph relative flex"
							>
								<span class="llama-logo flex"><Logo --logo-height="0.84rem" /></span>
								{#if badge}
									<svg viewBox="0 0 16 16" class="llama-badge absolute">
										<mask id="llama-badge-{badge}">
											<circle cx="8" cy="8" r="8" fill="#fff" />
											<path
												d={BADGE_PATHS[badge]}
												fill="none"
												stroke="#000"
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="1.9"
											/>
										</mask>
										<circle
											cx="8"
											cy="8"
											r="8"
											fill="currentColor"
											mask="url(#llama-badge-{badge})"
										/>
									</svg>
								{/if}
							</span>
							<!-- The models chapter's download, as Llama shows it. -->
							<span
								data-os-only="mac"
								class="download-tip absolute top-full left-1/2 mt-3 rounded-2xl px-4 py-2.5 text-sm font-normal whitespace-nowrap text-white"
							>
								Downloading {LANDING_HERO_HUB_REPO}…
							</span>
						</span>

						<!-- Bluetooth and Focus only where the bar has room. -->
						<MacStatusIcon name="bluetooth" class="max-lg:hidden @max-2xl:hidden" />
						<MacStatusIcon name="wifi" />
						<!-- Focus, off. -->
						<MacStatusIcon name="moon" class="opacity-40 max-lg:hidden @max-2xl:hidden" />
						<MacStatusIcon name="sound" />
						<MacStatusIcon name="battery" />
						<MacStatusIcon name="spotlight" />
						<MacStatusIcon name="controlCenter" />

						<!-- The date only where there's room for it. -->
						<span>Wed <span class="max-sm:hidden">Sep 23&nbsp;</span>10:24</span>
					</div>

					<!-- Animate the menu itself: fading a wrapper breaks its backdrop blur. -->
					<div
						style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
						class="mac-menu w-75 [--unveil-transform:var(--unveil-open)] *:origin-top-left *:unveil"
					>
						<MacMenu
							annotate={told ? undefined : heroMark}
							installed={menuInstalled}
							recommended={LANDING_MENU_RECOMMENDED.map(menuRow)}
						/>
					</div>
				</div>
			{/if}

			{#if !told}
				<!-- Windows flyout over the tray. 417px, as measured off the app;
		     zoomed to match the Mac menu's 300px (0.66 on phones). -->
				<div
					data-os-only={windowsOnly}
					aria-hidden="true"
					class="flex w-[417px] flex-col gap-3 justify-self-center [--hero-zoom:0.72] [zoom:var(--hero-zoom)] max-sm:[--hero-zoom:0.66]"
				>
					<div
						style:--unveil-step={step(LANDING_HERO_UNVEIL.menu)}
						class="windows-tray [--unveil-transform:var(--unveil-open)] *:origin-bottom-right *:unveil"
					>
						<WindowsTray
							annotate={told ? undefined : heroMark}
							catalog={[...LANDING_MENU_RECOMMENDED, ...LANDING_TRAY_MORE].map(trayEntry)}
							installed={LANDING_MENU_INSTALLED.map(trayModel)}
						/>
					</div>

					<!-- The tray; the mask fades it in so it reads as part of a taskbar. -->
					<div
						style:--unveil-step={step(LANDING_HERO_UNVEIL.rest)}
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
					<LandingHeroTerminal bind:marks={terminalMarks} />
				</div>

				<!-- The callouts, numbered to match the markers. -->
				<ol
					class="callouts flex max-w-md flex-col gap-8 md:order-first md:justify-self-center in-data-[os=linux]:md:max-lg:order-none"
				>
					{#snippet chatMac()}Chat with any model in your browser. Like ChatGPT, but on your
						{@render macOr()}.{/snippet}
					{#snippet words1()}
						{@render text(macOnly, 'Open chat', chatMac)}
						{@render text(
							windowsOnly,
							'Chat with your models',
							'Run one and chat, or press Alt + Space in any app. Like ChatGPT, but on your PC.'
						)}
						{@render text(
							'linux',
							'A local API',
							'One command runs the server. It speaks the OpenAI API, so coding agents, editors, and scripts just work.'
						)}
					{/snippet}
					{@render callout(1, words1)}
					{#snippet words2()}
						{@render text(
							'linux',
							'Chat in your browser',
							'The server comes with a full chat UI. Like ChatGPT, but on your computer.'
						)}
						{@render text(
							macOnly,
							'A local API',
							'Your apps connect here. It speaks the OpenAI API, so coding agents, editors, and scripts just work.'
						)}
						{@render text(
							windowsOnly,
							'A local API',
							'Llama runs the server for you. It speaks the OpenAI API, so coding agents, editors, and scripts just work.'
						)}
					{/snippet}
					{@render callout(2, words2)}
					{#snippet fitsMac()}Models that fit your {@render macOr()}, one click to install. Llama
						picks the settings.{/snippet}
					{#snippet words3()}
						{@render text(macOnly, 'Recommended for your Mac', fitsMac)}
						{@render text(
							windowsOnly,
							'Good models to start with',
							'Picks from llama.app’s catalog, one click to install. Or search all of Hugging Face.'
						)}
						{@render text(
							'linux',
							'Or chat in your terminal',
							'The other command starts a chat right where you typed it.'
						)}
					{/snippet}
					{@render callout(3, words3)}
				</ol>
			{/if}

			{#if told}
				<LandingHeroCursor {cursor} />
			{/if}

			<!-- The chat's stories and its window; on the models' page, below the menu bar. -->
			{#if told?.scene === 'chat' || told?.scene === 'hub'}
				<div
					data-os-only="mac other"
					class="hero-chat relative col-start-1 row-start-2 flex h-[28rem] flex-col gap-4 max-md:mb-8 md:absolute md:top-9 md:right-(--scene-r) md:bottom-14 md:left-(--scene-l) md:col-auto md:row-auto md:h-auto md:gap-9"
				>
					<!-- The stories to pick from, over the window while it shows the
				     chat; the models' page keeps their room, so the window does
				     not change size. -->
					<div
						aria-hidden="true"
						class={[
							'flex flex-none gap-2 overflow-x-auto [scrollbar-width:none] md:justify-center',
							scene !== 'chat' && 'invisible'
						]}
					>
						{#each LANDING_HERO_CHAT_STORIES as { label }, i (label)}
							<Button
								size="sm"
								tabindex={-1}
								variant={i === chatStory ? 'tertiary' : 'ghost'}
								onclick={() => pickStory(i)}
							>
								{label}
							</Button>
						{/each}
					</div>
					<LandingHeroChat
						class="min-h-0 w-full flex-1"
						page={scene === 'hub' ? 'hub' : 'chat'}
						hub={hubStep}
						play={chatOpen}
						bind:done={chatWhole}
						story={chatStory}
					/>
					<div class="absolute top-full mt-2 flex w-full justify-center">
						{#if scene === 'chat'}
							<LandingHeroReplay shown={chatWhole} onclick={() => pickStory(chatStory)} />
						{:else}
							<LandingHeroReplay shown={stage === 'done'} onclick={replayHub} />
						{/if}
					</div>
				</div>
			{/if}

			<!-- The API scene: one of the apps that use it pictured on Llama,
			     and the apps' marks to pick it by. -->
			{#if told?.scene === 'apps'}
				<div
					data-os-only="mac other"
					class="hero-apps col-start-1 row-start-2 flex h-[30rem] flex-col items-center gap-5 [zoom:0.75] md:absolute md:top-14 md:right-(--scene-r) md:bottom-10 md:left-(--scene-l) md:col-auto md:row-auto md:h-auto md:[zoom:1]"
				>
					<div bind:this={apps} style:--widest="{widest}px" class="group relative w-full flex-1">
						{#each API_APPS as app, i (app.name)}
							<div
								inert={i !== apiApp}
								data-shown={i === apiApp || undefined}
								class="app absolute inset-0 flex"
							>
								<LandingHeroAppPicture
									name={app.name}
									hermes={hermesStage}
									zed={zedStage}
									play={i === apiApp && inView}
									run={piRun}
									onreplay={replayApp}
								/>
							</div>
						{/each}
						<!-- To the app before and the next one, while the pointer is
					     over the picture, beside the widest of them. -->
						{#each [{ by: -1, Icon: ChevronLeft, side: 'right-(--beside)' }, { by: 1, Icon: ChevronRight, side: 'left-(--beside)' }] as const as { by, Icon, side } (by)}
							<Button
								size="icon"
								variant="ghost"
								aria-label={by === -1 ? 'Previous app' : 'Next app'}
								onclick={() => turnApp(by)}
								class="absolute top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 {side}"
							>
								<Icon />
							</Button>
						{/each}
					</div>
					<div class="flex items-center gap-2">
						{#each API_APPS as app, i (app.name)}
							<button
								type="button"
								title={app.name}
								data-shown={i === apiApp || undefined}
								onclick={() => (apiApp = i)}
								class="app-pick rounded-lg p-2"
							>
								<img src={app.mark} alt="" class={['h-6 w-auto', app.markDark && 'dark:hidden']} />
								{#if app.markDark}
									<img src={app.markDark} alt="" class="hidden h-6 w-auto dark:block" />
								{/if}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			<!-- The setup scene: a model's settings as Llama picks them. -->
			{#if told?.scene === 'setup'}
				<div data-os-only="mac other" class="hero-setup hero-still">
					<div class="w-full max-w-lg">{@render setup?.()}</div>
				</div>
			{/if}

			<!-- The light scene: what keeps Llama light, the last card under
			     the other two. -->
			{#if told?.scene === 'light'}
				<div data-os-only="mac other" class="hero-light hero-still">
					<div class="grid w-full max-w-2xl gap-4 sm:grid-cols-2 sm:*:last:col-span-2">
						{@render light?.()}
					</div>
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* Where the story shows, a point scrolls to its chapter; the others dim
	   while it is pointed at. */
	@media (min-width: 48rem) and (prefers-reduced-motion: no-preference) {
		:global([data-os='mac']) :is(.callout, .callout-mark) {
			cursor: pointer;
			transition: opacity 400ms ease;
		}

		:global([data-os='mac']) :is(.callout, .callout-mark)[data-dim] {
			opacity: 0.4;
		}
	}

	/* The scenes: the menu, the browser window, the apps and the cards
	   cross-fade as the chapter changes, all but the menu settling in from a
	   touch smaller. The menu itself fades, as fading a wrapper breaks its
	   backdrop blur. */
	:is(
		.menu-strip,
		.app-switcher,
		.menu-highlight,
		.mac-menu > :global(*),
		.hero-chat,
		.hero-apps,
		.hero-still
	) {
		transition:
			opacity 300ms var(--ease-out-quint),
			transform 300ms var(--ease-out-quint);
	}

	.hero-panel {
		--scene-scale: 0.985;
	}

	.hero-panel:not([data-scene='menu'])
		:is(.callouts, .app-switcher, .menu-strip, .menu-highlight, .mac-menu > :global(*)),
	.hero-panel:not([data-scene='chat'], [data-scene='hub']) .hero-chat,
	.hero-panel:not([data-scene='apps']) .hero-apps,
	.hero-panel:not([data-scene='setup']) .hero-setup,
	.hero-panel:not([data-scene='light']) .hero-light {
		transform: scale(var(--scene-scale));
		opacity: 0;
		pointer-events: none;
	}

	/* The scenes with nothing to play: their cards in the middle of the
	   banner's other two thirds; under the text on phones. */
	.hero-still {
		display: flex;
		grid-row-start: 2;
		grid-column-start: 1;
		align-items: center;
		justify-content: center;
	}

	@media (min-width: 48rem) {
		.hero-still {
			position: absolute;
			grid-area: auto;
			inset: 3.5rem var(--scene-r) 2.5rem var(--scene-l);
		}
	}

	/* Llama's tooltip, macOS's: dark glass with an arrow up to its item. */
	.download-tip {
		translate: -50% 0;
		background: rgb(40 40 40 / 0.85);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.25);
		backdrop-filter: blur(20px);
		opacity: 0;
		pointer-events: none;
		transition: opacity 200ms var(--ease-out-quint);
	}

	.download-tip::before {
		position: absolute;
		bottom: 100%;
		left: 50%;
		translate: -50% 0;
		border: 7px solid transparent;
		border-bottom-color: rgb(40 40 40 / 0.85);
		content: '';
	}

	/* Once Llama is clicked on the model's page, the page zooms back out and
	   stays, and the menu bar comes back over it where the chat chapter has
	   it, Llama's item lit, with the download's tooltip; then Llama's menu
	   opens with the download. */
	.hero-panel:is([data-hub='download'], [data-hub='progress']) :is(.menu-strip, .menu-highlight),
	.hero-panel[data-hub='download'] .download-tip,
	.hero-panel[data-hub='progress'] .mac-menu > :global(*) {
		transform: none;
		opacity: 1;
	}

	/* The downloading row in Llama's menu, as the app shows it: its logo
	   dimmed, and a pause button in place of the chevron. */
	.mac-menu :global(.row.model[data-download] .icon) {
		opacity: 0.5;
	}

	.mac-menu :global(.row.model[data-download] .trailing) {
		display: none;
	}

	.mac-menu :global(.row.model[data-download]::after) {
		width: 18px;
		height: 18px;
		flex: none;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Ccircle cx='10' cy='10' r='8.5' fill='none' stroke='%23007aff' stroke-width='1.5'/%3E%3Crect x='7' y='6.5' width='1.75' height='7' rx='.6' fill='%23007aff'/%3E%3Crect x='11.25' y='6.5' width='1.75' height='7' rx='.6' fill='%23007aff'/%3E%3C/svg%3E")
			center / contain no-repeat;
		content: '';
	}

	.hero-panel:is([data-hub='download'], [data-hub='progress']) .mac-picture {
		z-index: 2;
	}

	/* One app's picture at a time, cross-fading; the others' marks wait
	   half faded. */
	/* The chevrons' edge: --gap out from the widest picture, centred. */
	.group {
		--gap: 1.5rem;
		--beside: calc(50% + var(--widest) / 2 + var(--gap));
	}

	.app {
		transition: opacity 300ms var(--ease-out-quint);
	}

	.app:not([data-shown]) {
		opacity: 0;
		pointer-events: none;
	}

	.app-pick {
		opacity: 0.4;
		transition: opacity 200ms var(--ease-out-quint);
	}

	.app-pick:hover {
		opacity: 0.7;
	}

	.app-pick[data-shown] {
		opacity: 1;
	}

	/* Half strength with no model loaded; the icon is cut away in a ring
	   around the badge. */
	.llama-glyph {
		--badge: 0.56rem;
		--badge-gap: 1.5px;
		--badge-right: -0.22rem;
		--badge-bottom: -0.16rem;
	}

	.llama-glyph[data-muted] {
		opacity: 0.5;
	}

	.llama-badge {
		right: var(--badge-right);
		bottom: var(--badge-bottom);
		width: var(--badge);
		height: var(--badge);
	}

	.llama-glyph[data-badge] .llama-logo {
		mask: radial-gradient(
			circle at calc(100% + var(--badge-right) * -1 - var(--badge) / 2)
				calc(100% + var(--badge-bottom) * -1 - var(--badge) / 2),
			transparent calc(var(--badge) / 2 + var(--badge-gap)),
			#000 calc(var(--badge) / 2 + var(--badge-gap) + 0.5px)
		);
	}

	/* Taller than the tray's own 560px, so the picture is as tall as the Mac
	   menu's (485px at the 0.72 zoom); the catalog shows more models. */
	.windows-tray :global(.flyout:not(.only-card)) {
		height: 614px;
	}

	/* On Linux, a step shows once its number appears in the terminal. */
	li > :global(*) {
		transition: opacity 500ms;
	}

	:global([data-os='linux']) li[data-waiting] > :global(*) {
		opacity: 0;
	}
</style>
