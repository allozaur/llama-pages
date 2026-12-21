<script lang="ts">
	// What an app in the hero's API scene looks like on Llama: Pi's terminal
	// (its docs' setup, then /llama as Pi shows it), VS Code completing code
	// through llama.vscode, and Hermes's and Zed's own screens (as of
	// December 2026).
	import LandingHeroHermes from './LandingHeroHermes.svelte';
	import LandingHeroPi from './LandingHeroPi.svelte';
	import LandingHeroZed from './LandingHeroZed.svelte';
	import { RotateCcw } from '@lucide/svelte';
	import type { LandingHeroHermesStage, LandingHeroZedStage } from '$lib/constants';

	interface Props {
		// Where Hermes's setup has got.
		hermes?: LandingHeroHermesStage;
		name: string;
		// Plays the app's setup again.
		onreplay?: () => void;
		// Runs the app's animation, where it has its own.
		play?: boolean;
		// Counts up to play Pi's again.
		run?: number;
		// Where Zed's settings have got.
		zed?: LandingHeroZedStage;
	}

	let { hermes, name, onreplay, play = false, run = 0, zed }: Props = $props();

	let piDone = $state(false);
	// Whether the app's setup has played to its end; VS Code has none.
	const finished = $derived(
		name === 'Pi'
			? piDone
			: name === 'Hermes'
				? hermes === 'running'
				: name === 'Zed' && zed === 'llama'
	);
</script>

<span class="picture relative flex min-h-0 flex-1 flex-col items-center justify-center gap-2">
	{#if name === 'Zed'}
		<LandingHeroZed stage={zed} />
	{:else if name === 'Pi'}
		<LandingHeroPi {play} {run} ondone={(done) => (piDone = done)} />
	{:else if name === 'Hermes'}
		<LandingHeroHermes stage={hermes} />
	{:else}
		<span
			class="editor relative flex h-88 max-h-full w-144 max-w-full flex-col overflow-hidden rounded-xl font-mono shadow-xl"
		>
			<span class="flex flex-1 flex-col gap-[0.2em] p-[1.6em]">
				<span><em>def</em> <u>fibonacci</u>(n):</span>
				<span class="pl-[4ch]"><em>if</em> n &lt;= 1:</span>
				<span class="pl-[8ch]"><em>return</em> n</span>
				<span class="truncate pl-[4ch]"
					><b></b><s>return fibonacci(n - 1) + fibonacci(n - 2)</s></span
				>
			</span>
			<span class="status flex justify-between px-[1.6em] py-[0.4em]">
				<span>llama.vscode</span>
				<span>Tab to accept</span>
			</span>
		</span>
	{/if}
	<button
		type="button"
		tabindex="-1"
		data-shown={finished || undefined}
		onclick={onreplay}
		class="replay flex flex-none items-center gap-1 rounded-md px-2 py-1 text-xs"
	>
		<RotateCcw class="size-3" />
		Replay
	</button>
</span>

<style>
	/* Each app at its own type size, in a box of its own. */
	.picture {
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	/* Replay: a ghost of a button under the app, once its setup has played. */
	.replay {
		opacity: 0;
		pointer-events: none;
		transition: opacity 200ms var(--ease-out-quint);
	}

	.replay[data-shown] {
		opacity: 0.35;
		pointer-events: auto;
	}

	.replay[data-shown]:hover {
		opacity: 0.8;
	}

	/* VS Code's dark theme: keywords, a function name, the completion ghosted
	   after the caret, and the status bar. */
	.editor {
		background: #1e1e1e;
		color: #d4d4d4;
	}

	.editor em {
		color: #c586c0;
		font-style: normal;
	}

	.editor u {
		color: #dcdcaa;
		text-decoration: none;
	}

	.editor b {
		width: 1px;
	}

	.editor s {
		color: #6e6e6e;
		font-style: italic;
		text-decoration: none;
	}

	.status {
		background: #007acc;
		color: #fff;
	}
</style>
