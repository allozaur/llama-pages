<script lang="ts">
	// Pi in a terminal, set up on Llama (Pi 1.7, December 2026). With `play`
	// it plays the setup, once for each `run`: the env var, pi, /llama, and
	// the arrow down its list of the server's models. From then on it shows
	// that last frame.
	import { LANDING_API_BASE_URL, LANDING_HERO_PI } from '$lib/constants';
	import { onDestroy, untrack } from 'svelte';

	const { command, models, pauseMs, pick, rowMs, typeMs, version } = LANDING_HERO_PI;
	const EXPORT = `export LLAMA_BASE_URL=${LANDING_API_BASE_URL}`;
	const LAUNCH = 'pi';

	// Pi's mark as its terminal prints it: four cells by four half lines.
	const PI_MARK = [
		['coral', 'coral', 'coral', null],
		['blue', null, 'coral', null],
		['blue', 'blue', null, 'amber'],
		['blue', null, null, 'amber']
	] as const;

	// Where the session is: in the shell, at Pi's prompt, or in /llama's list.
	type Stage = 'shell' | 'prompt' | 'models';

	// The last frame: everything typed, /llama's list open on the model to
	// pick, just before Enter.
	const LAST = { exported: EXPORT.length, launched: LAUNCH.length, row: pick, typed: 0 };

	interface Props {
		// Told whether the setup has played to its end.
		ondone?: (done: boolean) => void;
		play?: boolean;
		run?: number;
	}

	let { ondone, play = false, run = 0 }: Props = $props();

	let stage = $state<Stage>('models');
	let shown = $state<Record<keyof typeof LAST, number>>({ ...LAST });
	let timers: ReturnType<typeof setTimeout>[] = [];
	let ran = -1;

	function clear() {
		timers.forEach(clearTimeout);
		timers = [];
	}

	function stop() {
		clear();
		stage = 'models';
		shown = { ...LAST };
		ondone?.(true);
	}

	function start() {
		clear();
		ondone?.(false);
		stage = 'shell';
		shown = { exported: 0, launched: 0, row: 0, typed: 0 };

		let time = pauseMs;

		const at = (run: () => void) => timers.push(setTimeout(run, time));
		const type = (key: 'exported' | 'launched' | 'typed', length: number) => {
			for (let n = 1; n <= length; n++) {
				time += typeMs;
				at(() => (shown[key] = n));
			}
			time += pauseMs;
		};

		type('exported', EXPORT.length);
		type('launched', LAUNCH.length);
		at(() => (stage = 'prompt'));
		time += pauseMs;
		type('typed', command.length);
		at(() => (stage = 'models'));
		time += pauseMs;
		for (let row = 1; row <= pick; row++) {
			time += rowMs;
			at(() => (shown.row = row));
		}
		at(() => ondone?.(true));
	}

	$effect(() => {
		if (!play) {
			untrack(stop);
		} else if (ran !== run) {
			ran = run;
			untrack(start);
		}
	});

	onDestroy(stop);
</script>

<span
	class="terminal relative flex h-88 max-h-full w-144 max-w-full flex-col justify-end overflow-hidden rounded-xl p-4 font-mono shadow-xl"
>
	<span class="flex gap-[1ch]">
		<i>$</i>
		<span class="truncate">
			{EXPORT.slice(0, shown.exported)}{#if shown.exported < EXPORT.length}<b></b>{/if}
		</span>
	</span>
	{#if shown.exported === EXPORT.length}
		<span class="flex gap-[1ch]">
			<i>$</i>
			<span
				>{LAUNCH.slice(0, shown.launched)}{#if stage === 'shell'}<b></b>{/if}</span
			>
		</span>
	{/if}

	{#if stage !== 'shell'}
		<!-- Pi's mark, two lines tall, beside its version and key hints. Drawn
		     cell by cell (a character wide, half a line tall), since block
		     characters leave gaps at this line height. -->
		<span class="mt-2 flex gap-[1ch]">
			<svg viewBox="0 0 4 4" preserveAspectRatio="none" class="mark flex-none">
				{#each PI_MARK as row, y (y)}
					{#each row as cell, x (x)}
						{#if cell}
							<rect {x} {y} width="1.02" height="1.02" class={cell} />
						{/if}
					{/each}
				{/each}
			</svg>
			<span class="flex min-w-0 flex-col">
				<i>{version}</i>
				<i class="truncate">escape interrupt · / commands · ! bash</i>
			</span>
		</span>

		{#if stage === 'models'}
			<span class="rule violet mt-2"></span>
			<strong>llama.cpp models</strong>
			<i>{LANDING_API_BASE_URL}</i>
			<span class="mt-2 flex flex-col">
				{#each models as model, i (model)}
					<span class={['flex gap-[1ch]', i === shown.row && 'violet']}>
						<span class="w-[1ch] flex-none">{i === shown.row ? '→' : ''}</span>
						<span class="truncate">{model}</span>
					</span>
				{/each}
				<i class="pl-[2ch]">({shown.row + 1}/{models.length})</i>
			</span>
			<i class="mt-2 truncate">enter load/unload/download • escape/ctrl+c close</i>
			<span class="rule violet"></span>
		{:else}
			<span class="rule mt-2"></span>
			<span>{command.slice(0, shown.typed)}<b></b></span>
			<span class="rule"></span>
			{#if shown.typed > 0}
				<span class="violet flex gap-[4ch]">
					<span>→ llama</span>
					<span class="truncate">Manage llama.cpp router models</span>
				</span>
			{/if}
		{/if}

		<!-- Pi's footer: context used and the model, none picked yet. -->
		<i class="flex justify-between gap-3">
			<span class="flex-none">0.0%/0 (auto)</span>
			<span class="truncate">unknown</span>
		</i>
	{/if}
</span>

<style>
	.terminal {
		--violet: #9d8fe6;
		--dim: #7a7a88;

		background: #0b0b10;
		color: #d4d4dc;
		/* A terminal's own type size, whatever the picture's. */
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	.terminal i {
		color: var(--dim);
		font-style: normal;
	}

	.terminal strong {
		font-weight: 700;
	}

	/* The block caret. */
	.terminal b {
		display: inline-block;
		width: 0.55em;
		height: 1.1em;
		background: currentcolor;
		vertical-align: text-bottom;
	}

	.rule {
		flex: none;
		border-top: 1px solid var(--dim);
		margin-block: 0.35em;
	}

	.rule.violet {
		border-color: var(--violet);
	}

	.violet {
		color: var(--violet);
	}

	/* Pi's mark, in its own colors: four characters wide, two lines tall. */
	.mark {
		width: 4ch;
		height: 3em;
		shape-rendering: crispEdges;
	}

	.blue {
		fill: rgb(79 142 179);
	}

	.coral {
		fill: rgb(228 138 122);
	}

	.amber {
		fill: rgb(234 182 93);
	}
</style>
