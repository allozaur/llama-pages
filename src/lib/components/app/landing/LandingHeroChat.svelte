<!-- A Safari window with Llama's chat open in it, as Open chat shows it, or a
     model's page on Hugging Face. A picture only: nothing in it works, but the
     chat plays a question typed and sent, and its answer streamed. -->
<script lang="ts">
	import Logo from '../misc/Logo.svelte';
	import MacStatusIcon from '../misc/MacStatusIcon.svelte';
	import { ArrowUp, ChevronDown, FileText, Languages, Mic, Plus, Square } from '@lucide/svelte';
	import hubMenu from '$lib/assets/hub/menu.webp';
	import hubPage from '$lib/assets/hub/page.webp';
	import {
		LANDING_EXAMPLE_MODEL,
		LANDING_HERO_CHAT_STORIES,
		LANDING_HERO_CHAT_TURN,
		LANDING_HERO_HUB,
		LANDING_HERO_HUB_SHOT,
		LANDING_HERO_HUB_VIEW,
		LANDING_HERO_STORY,
		type LandingHeroHubStep
	} from '$lib/constants';

	// macOS's window buttons: close, minimize, zoom; lit from above.
	const WINDOW_BUTTONS = [
		{ color: '#ec6559', shine: '#f58d83' },
		{ color: '#f5bb1c', shine: '#fbd45f' },
		{ color: '#5cc02a', shine: '#8fdb62' }
	];

	interface Props {
		class?: string;
		/** The page open in it: Llama's chat, or a model's page on Hugging Face. */
		page?: 'chat' | 'hub';
		/** How far the model's page has got: its menu open, Llama picked. */
		hub?: LandingHeroHubStep;
		/** Plays the chat's exchange; turned off, the chat is empty again. */
		play?: boolean;
		/** The exchange has played before: it shows whole. */
		done?: boolean;
		/** Which of the stories the exchange is, by its place among them. */
		story?: number;
	}

	let {
		class: className = '',
		done = $bindable(false),
		hub = 'page',
		page = 'chat',
		play = false,
		story = 0
	}: Props = $props();

	// The Hub page's screenshots, and a spot in them, in percent of the shot.
	const SHOT = LANDING_HERO_HUB_SHOT;
	const spot = (box: { height: number; left: number; top: number; width: number }) =>
		`left: ${(box.left / SHOT.width) * 100}%; top: ${(box.top / SHOT.height) * 100}%; ` +
		`width: ${(box.width / SHOT.width) * 100}%; height: ${(box.height / SHOT.height) * 100}%`;
	const menuOpen = $derived(hub === 'menu' || hub === 'hover');

	// Zoomed in on Use this model while the tour clicks through its menu: the
	// window scales up with the button at the view's focus point.
	let safari: HTMLElement | undefined = $state();
	let focus = $state('');

	$effect(() => {
		const zoomed = page === 'hub' && (hub === 'zoom' || hub === 'menu' || hub === 'hover');

		if (!zoomed || !safari) {
			focus = '';

			return;
		}

		if (focus) {
			return;
		}

		const button = safari.querySelector('.hub-use')?.getBoundingClientRect();
		const frame = safari.getBoundingClientRect();

		if (button) {
			const { focusX, focusY, scale } = LANDING_HERO_HUB_VIEW;
			const x = button.left + button.width / 2 - frame.left;
			const y = button.top + button.height / 2 - frame.top;
			// Kept within the window, so the view never runs past its edges.
			const within = (n: number, size: number) => Math.min(Math.max(n, size - size * scale), 0);
			const dx = within(frame.width * focusX - x * scale, frame.width);
			const dy = within(frame.height * focusY - y * scale, frame.height);

			// The window's lengths are zoomed, so its translation is undone by the zoom.
			focus = `translate(${dx / LANDING_HERO_STORY.zoom}px, ${dy / LANDING_HERO_STORY.zoom}px) scale(${scale})`;
		}
	});

	const ADDRESS = { chat: 'localhost:9931', hub: 'huggingface.co' };

	// The exchange: how much of the question is typed, whether it's sent, and
	// how many of the answer's words have streamed in.
	const turn = $derived(LANDING_HERO_CHAT_STORIES[story]);
	const answerWords = $derived(turn.answer.split(/(?<=\s)/));
	let typed = $state(0);
	let sent = $state(false);
	let streamed = $state(0);

	const draft = $derived(sent ? '' : turn.question.slice(0, typed));
	const streaming = $derived(sent && streamed < answerWords.length);

	$effect(() => {
		const whole = play && done;
		const { question } = turn;
		const words = answerWords.length;

		typed = 0;
		sent = whole;
		streamed = whole ? words : 0;

		if (!play || done) {
			return;
		}

		const { sendPause, start, thinkMs, tokenMs, typeMs } = LANDING_HERO_CHAT_TURN;
		const timers: ReturnType<typeof setTimeout>[] = [];
		const at = (ms: number, run: () => void) => timers.push(setTimeout(run, ms));
		const sentAt = start + question.length * typeMs + sendPause;

		for (let i = 1; i <= question.length; i++) {
			at(start + i * typeMs, () => (typed = i));
		}
		at(sentAt, () => (sent = true));
		for (let i = 1; i <= words; i++) {
			at(sentAt + thinkMs + i * tokenMs, () => {
				streamed = i;

				if (i === words) {
					done = true;
				}
			});
		}

		return () => timers.forEach(clearTimeout);
	});
</script>

<!-- The document the question is about, as a file chip. -->
{#snippet attachment()}
	<span
		class="inline-flex items-center gap-2 rounded-xl border border-foreground/10 py-1.5 pr-3 pl-2"
	>
		<span class="flex size-8 items-center justify-center rounded-lg bg-muted">
			<FileText class="size-4 text-muted-foreground" />
		</span>
		<span class="flex flex-col text-sm leading-tight">
			<span class="font-medium">{turn.attachment.name}</span>
			<span class="text-xs text-muted-foreground">{turn.attachment.kind}</span>
		</span>
	</span>
{/snippet}

<!-- The Hub page's screenshots load with the page, ready for the models chapter. -->
<svelte:head>
	<link rel="preload" as="image" href={hubPage} />
	<link rel="preload" as="image" href={hubMenu} />
</svelte:head>

<!-- The window's frame: zoomed in, it shows the part of the window in view. -->
<div aria-hidden="true" class="overflow-hidden rounded-xl shadow-2xl {className}">
	<div
		bind:this={safari}
		style:transform={focus || undefined}
		style:zoom={LANDING_HERO_STORY.zoom}
		style:--hub-zoom="{LANDING_HERO_HUB.zoomMs}ms"
		class="safari @container flex size-full origin-top-left flex-col overflow-hidden rounded-xl border border-foreground/10 bg-background text-foreground"
	>
		<!-- Safari's toolbar, to the sizes of the real one (Safari 26): 52px tall,
	     36px capsules, 14px window buttons 23px apart, the address field 41% of
	     the window. The glyphs take their size from the 14.5px font. -->
		<div class="toolbar flex h-13 shrink-0 items-center pr-[7px] pl-4.5 text-[0.90625rem]">
			<span class="flex gap-[9px]">
				{#each WINDOW_BUTTONS as button (button.color)}
					<span
						style:background="radial-gradient(circle at 50% 25%, {button.shine}, {button.color} 70%)"
						class="size-3.5 rounded-full inset-ring inset-ring-black/15"
					></span>
				{/each}
			</span>
			<span class="capsule ml-4.5 flex items-center gap-2.5 px-3">
				<MacStatusIcon name="sidebar" />
				<MacStatusIcon name="chevronDown" class="text-[0.625rem]" />
			</span>
			<!-- A narrow window drops back and forward, and share, as Safari does. -->
			<span class="capsule ml-2 flex items-center gap-3 px-3.5 @max-lg:hidden">
				<MacStatusIcon name="back" />
				<span class="h-4.5 w-px bg-foreground/15"></span>
				<MacStatusIcon name="forward" class="opacity-35" />
			</span>

			<!-- In a narrow window the address field takes what room there is. -->
			<span
				class="capsule mx-auto flex w-[41%] items-center px-4 text-[0.8125rem] @max-2xl:mx-2 @max-2xl:w-auto @max-2xl:min-w-0 @max-2xl:flex-1"
			>
				<MacStatusIcon name="lines" class="text-[0.625rem] @max-2xl:hidden" />
				<span class="flex-1 truncate text-center font-medium text-foreground">{ADDRESS[page]}</span>
				<Languages class="mr-2 size-3.5 @max-2xl:hidden" />
				<MacStatusIcon name="reload" class="text-[0.6875rem]" />
			</span>

			<span class="capsule flex items-center gap-5 px-3">
				<MacStatusIcon name="share" class="text-[0.8125rem] @max-lg:hidden" />
				<MacStatusIcon name="plus" />
				<MacStatusIcon name="tabs" class="text-[0.8125rem]" />
			</span>
		</div>

		{#if page === 'hub'}
			<!-- The model's page on the Hub, as screenshots: the page, with Use
			     this model's menu fading in over it, and the spots the cursor
			     clicks; on Llama, its row lights as the Hub's do on hover. -->
			<div class="min-h-0 flex-1 overflow-hidden bg-white">
				<div class="relative" style:aspect-ratio="{SHOT.width} / {SHOT.height}">
					<img alt="" src={hubPage} class="absolute inset-0 size-full" />
					<img
						alt=""
						src={hubMenu}
						class={[
							'absolute inset-0 size-full transition-opacity duration-150',
							!menuOpen && 'opacity-0'
						]}
					/>
					<span style={spot(SHOT.use)} class="hub-use absolute"></span>
					<span
						style={spot(SHOT.pick)}
						class={[
							'hub-pick absolute bg-black/3 transition-opacity',
							hub !== 'hover' && 'opacity-0'
						]}
					></span>
				</div>
			</div>
		{:else}
			<!-- Llama's chat without agent features, to the app's own sizes (Llama
		     Chat, December 2026): a 48rem column 1rem from the window's sides, a
		     36px logo button in the corner, 16px text; a greeting over the form
		     in the middle, then the conversation from the top, the form at the
		     bottom. -->
			<div
				class={[
					'relative flex min-h-0 flex-1 flex-col items-center gap-8 px-4 pb-4',
					!sent && 'justify-center pt-4'
				]}
			>
				<span class="absolute top-4 left-2 flex size-9 items-center justify-center">
					<Logo --logo-height="1rem" />
				</span>

				{#if sent}
					<div class="flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-hidden pt-19">
						<div class="turn mb-2 ml-auto">{@render attachment()}</div>
						<div class="turn mb-8 ml-auto max-w-4/5 rounded-2xl bg-muted px-3.75 py-2.5">
							{turn.question}
						</div>
						<p class="min-h-6 whitespace-pre-line">
							{answerWords.slice(0, streamed).join('')}{#if streaming}<span class="streaming-dot"
								></span>{/if}
						</p>
					</div>
				{:else}
					<div class="text-center">
						<p class="text-3xl font-semibold tracking-tight">Hello there</p>
						<p class="mt-2 text-lg text-muted-foreground">
							Type a message or upload files to get started
						</p>
					</div>
				{/if}

				<!-- The form: the file to send with the message, then a single row of
			     add, the message, the model, voice and send (stop while the answer
			     streams). -->
				<div class="w-full max-w-3xl rounded-[1.25rem] site-tile shadow-lg">
					{#if !sent}
						<div class="px-3 pt-3">{@render attachment()}</div>
					{/if}
					<div class="flex items-center gap-2 px-3 py-2.5">
						<span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
							<Plus class="size-4" />
						</span>
						<span class="min-w-0 flex-1 truncate pl-1">
							{#if draft}
								{draft}<span class="caret"></span>
							{:else}
								<span class="text-muted-foreground">Type a message…</span>
							{/if}
						</span>
						<span class="flex shrink-0 items-center gap-1.5 text-sm font-medium @max-xl:hidden">
							{LANDING_EXAMPLE_MODEL.name}
							<span
								class="rounded-[5px] border border-foreground/10 bg-foreground/4 px-1.5 text-[11px] leading-4 font-normal text-muted-foreground"
								>{LANDING_EXAMPLE_MODEL.params}</span
							>
							<ChevronDown class="size-3.5 text-muted-foreground" />
						</span>
						<span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
							<Mic class="size-4 text-muted-foreground" />
						</span>
						{#if streaming}
							<span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
								<Square class="size-3.5 fill-muted-foreground stroke-muted-foreground" />
							</span>
						{:else}
							<span
								class={[
									'flex size-8 shrink-0 items-center justify-center rounded-full text-background transition-colors',
									draft ? 'bg-foreground' : 'bg-foreground/25'
								]}
							>
								<ArrowUp class="size-4" />
							</span>
						{/if}
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	/* A message arriving in the chat. */
	.turn {
		animation: turn-in 400ms var(--ease-out-quint) both;
	}

	@keyframes turn-in {
		from {
			transform: translateY(0.5rem);
			opacity: 0;
		}
	}

	/* The text caret while the question is typed. */
	.caret {
		display: inline-block;
		width: 1.5px;
		height: 1.1em;
		margin-left: 1px;
		vertical-align: text-bottom;
		background: currentColor;
	}

	/* The zoom in and out on Use this model, easing in and out. */
	.safari {
		transition: transform var(--hub-zoom) cubic-bezier(0.65, 0, 0.35, 1);
	}

	/* The dot that trails the answer while it streams. */
	.streaming-dot {
		display: inline-block;
		width: 0.6em;
		height: 0.6em;
		margin-left: 0.25em;
		border-radius: 9999px;
		background: currentColor;
		animation: pulse 1s ease-in-out infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.3;
		}
	}

	/* Safari's toolbar colours, measured from screenshots: in light mode a
	   grey bar with paler capsules lit along their lower edge; in dark mode
	   capsules lighter than the bar, lit along the top. */
	.safari {
		--toolbar-top: #ebebeb;
		--toolbar-bottom: #e0e0e0;
		--toolbar-edge: #d6d6d6;
		--toolbar-ink: #1b1b1b;
		--capsule-top: #ececec;
		--capsule-bottom: #f3f3f3;
		--capsule-outline: rgb(0 0 0 / 0.07);
		--capsule-light: inset 0 -1px 0 #fff;
	}

	:global(.dark) .safari {
		--toolbar-top: color-mix(in oklab, var(--fg-default) 7%, transparent);
		--toolbar-bottom: var(--toolbar-top);
		--toolbar-edge: transparent;
		--toolbar-ink: color-mix(in oklab, var(--fg-default) 90%, transparent);
		--capsule-top: color-mix(in oklab, var(--fg-default) 15%, transparent);
		--capsule-bottom: color-mix(in oklab, var(--fg-default) 9%, transparent);
		--capsule-outline: color-mix(in oklab, var(--fg-default) 7%, transparent);
		--capsule-light: inset 0 1px 0 color-mix(in oklab, var(--fg-default) 14%, transparent);
	}

	.toolbar {
		border-bottom: 1px solid var(--toolbar-edge);
		background: linear-gradient(var(--toolbar-top), var(--toolbar-bottom));
		color: var(--toolbar-ink);
	}

	/* A toolbar group: Safari's glass capsule. Its display is a utility, so
	   one can be hidden. */
	.capsule {
		height: 36px;
		border-radius: 9999px;
		background: linear-gradient(var(--capsule-top), var(--capsule-bottom));
		box-shadow:
			var(--capsule-light),
			inset 0 0 0 1px var(--capsule-outline);
	}
</style>
