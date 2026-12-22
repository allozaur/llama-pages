<script lang="ts">
	// Hermes's Local Models settings on Llama (Hermes Agent 1.0, December
	// 2026), at a `stage` of a first visit: its setup card, then the llama.cpp
	// runtime it found, ready, then running. The banner's cursor clicks its
	// `choose` and `start` buttons.
	import { Check, Cpu, Download, Zap } from '@lucide/svelte';
	import { LANDING_HERO_HERMES, type LandingHeroHermesStage } from '$lib/constants';

	const { build, model, setup } = LANDING_HERO_HERMES;

	let { stage = 'setup' }: { stage?: LandingHeroHermesStage } = $props();

	const running = $derived(stage === 'running');
</script>

<span
	class="hermes relative grid max-h-full w-144 max-w-full grid-cols-1 overflow-hidden rounded-xl p-6 shadow-xl"
>
	<span
		data-shown={stage === 'setup' || undefined}
		class="view col-start-1 row-start-1 flex flex-col items-center justify-center gap-2 text-center"
	>
		<span class="chip mb-2 flex size-11 items-center justify-center rounded-xl">
			<Cpu class="size-5" />
		</span>
		<span class="text-base font-medium">{setup.name}</span>
		<span class="muted max-w-88">
			One click sets everything up: the local engine, {setup.name} ({setup.size} download), and your default
			for new chats. Nothing leaves this computer.
		</span>
		<span class="mt-3 flex items-center gap-2.5 font-medium">
			<span class="choose button rounded-md px-2 py-1 text-xs"> Let me choose </span>
			<span class="primary flex items-center gap-1.5 rounded-md px-3 py-2">
				<Zap class="size-3.5" />
				Set up for me
			</span>
		</span>
	</span>

	<span
		data-shown={stage !== 'setup' || undefined}
		class="view col-start-1 row-start-1 flex flex-col gap-3"
	>
		<span class="flex items-center justify-between">
			<span class="font-medium">Local runtime</span>
			<span class="flex items-center gap-2">
				<span class="muted">{build}</span>
				<span class="badge rounded px-1.5 py-0.5 text-xs font-medium">
					{running ? 'Running' : 'Ready · metal'}
				</span>
			</span>
		</span>

		<span class="box flex flex-col gap-3 rounded-xl p-4">
			<span class="flex min-h-19 items-start justify-between gap-4">
				<span class="flex flex-col gap-0.5">
					<span class="font-medium">llama.cpp runtime installed</span>
					<span class="muted">
						{#if running}
							The local server is running. Turning it off frees all GPU memory and stops new chats
							from using local models until you turn it back on.
						{:else}
							Build {build}, metal backend. Hermes starts and manages the server for you.
						{/if}
					</span>
				</span>
				<span
					class="button start flex flex-none items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium"
				>
					{#if running}
						<span class="size-2 rounded-[1px] border border-current"></span>
						Turn off
					{:else}
						<Zap class="size-3.5" />
						Turn on
					{/if}
				</span>
			</span>
			<span class="divider"></span>
			<span class="flex flex-col gap-0.5">
				<span class="flex items-center gap-2 font-medium">
					<Check class="check size-3.5 rounded-xs p-px" strokeWidth={3} />
					Engine up to date
				</span>
				<span class="muted">Running llama.cpp {build} (metal).</span>
			</span>
		</span>

		<span class="mt-1 font-medium">Models</span>
		<span class="box flex items-center justify-between gap-4 rounded-xl p-4">
			<span class="flex min-w-0 flex-col gap-1">
				<span class="font-medium">{model.name}</span>
				<span class="muted truncate">{model.about}</span>
				<span class="flex gap-1.5 text-xs font-medium">
					{#each model.tags as tag, i (tag)}
						<span class={['rounded px-1.5 py-0.5', i < model.tags.length - 1 ? 'fits' : 'tag']}>
							{tag}
						</span>
					{/each}
				</span>
			</span>
			<span class="button flex flex-none items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium">
				<Download class="size-3.5" />
				Download · {model.size}
			</span>
		</span>
	</span>
</span>

<style>
	/* Hermes's light theme: pale grey, its panels a shade darker, its accent
	   blue; its dark theme, on dark pages, is indigo with a violet accent. */
	.hermes {
		--surface: #f7f7f7;
		--panel: #ececec;
		--ink: #16161a;
		--muted: rgb(22 22 26 / 0.65);
		--line: rgb(0 0 0 / 0.1);
		--button-line: rgb(0 0 0 / 0.2);
		--badge: #dedefa;
		--badge-ink: #1a1ae6;
		--green: #0f9d6c;
		--fits: rgb(15 157 108 / 0.1);
		--tag: rgb(0 0 0 / 0.06);
		--primary: #0a0af5;

		background: var(--surface);
		color: var(--ink);
		font-size: 0.8125rem;
		line-height: 1.4;
	}

	:global(.dark) .hermes {
		--surface: #0e0f24;
		--panel: #14152b;
		--ink: #f2f2f7;
		--muted: rgb(242 242 247 / 0.6);
		--line: rgb(255 255 255 / 0.1);
		--button-line: rgb(255 255 255 / 0.25);
		--badge: #1d1f4d;
		--badge-ink: #8f8cf5;
		--green: #4fd39a;
		--fits: rgb(63 185 127 / 0.12);
		--tag: rgb(255 255 255 / 0.08);
	}

	/* The setup card and the settings share the box and cross-fade. */
	.view {
		transition: opacity 250ms var(--ease-out-quint);
	}

	.view:not([data-shown]) {
		opacity: 0;
	}

	.chip {
		background: var(--badge);
		color: var(--badge-ink);
	}

	.primary {
		background: var(--primary);
		color: white;
	}

	.muted {
		color: var(--muted);
	}

	.box {
		background: var(--panel);
	}

	.badge {
		background: var(--badge);
		color: var(--badge-ink);
	}

	.button {
		border: 1px solid var(--button-line);
	}

	.divider {
		border-top: 1px solid var(--line);
	}

	.hermes :global(.check) {
		border: 1px solid var(--green);
		color: var(--green);
	}

	/* The model's tags: green where it fits, grey for what it can do. */
	.fits {
		background: var(--fits);
		color: var(--green);
	}

	.tag {
		background: var(--tag);
		color: var(--muted);
	}
</style>
