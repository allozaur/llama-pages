<!-- A fact: its drawing on the hero's sky, and its words under it. Or, set
     on that sky already (`glass`), a glass card with the words over the
     drawing. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		body: string;
		/** The fact's drawing; hidden from screen readers, as the text says it. */
		art: Snippet;
		/** Sets the drawing on a card of its own, floating on the sky. */
		framed?: boolean;
		glass?: boolean;
	}

	let { art, body, framed = false, glass = false, title }: Props = $props();
</script>

{#if glass}
	<div class="site-card flex flex-col gap-6 rounded-xl p-5">
		<div>
			<h3 class="font-semibold">{title}</h3>
			<p class="mt-1 text-sm leading-relaxed text-foreground/70">{body}</p>
		</div>
		<div aria-hidden="true" class="mt-auto text-xs">{@render art()}</div>
	</div>
{:else}
	<div class="flex flex-col gap-5">
		<div
			aria-hidden="true"
			class={[
				'flex h-60 items-center justify-center rounded-2xl sky-panel text-xs',
				framed ? 'p-4' : 'p-6'
			]}
		>
			{#if framed}
				<span class="site-card w-full rounded-xl p-3 shadow-lg">{@render art()}</span>
			{:else}
				{@render art()}
			{/if}
		</div>
		<div class="px-1">
			<h3 class="font-semibold">{title}</h3>
			<p class="mt-1 leading-relaxed text-foreground/70">{body}</p>
		</div>
	</div>
{/if}
