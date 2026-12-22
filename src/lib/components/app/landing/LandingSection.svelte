<!-- A homepage section: its kicker, h2 and intro, then its content. h2s set
     their own leading, since the global `leading-7` would cramp them when
     they wrap. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
		/** Small print over the title. */
		kicker?: string;
		title: Snippet;
		/** The intro under the title. */
		intro?: Snippet;
		/** Small muted print under the intro. */
		aside?: Snippet;
		/** The header's box; beside the content in a grid section. */
		headerClass?: string;
		children: Snippet;
	}

	let {
		aside,
		children,
		class: className = '',
		headerClass = 'mb-8 max-w-2xl md:mb-10',
		intro,
		kicker,
		title,
		...rest
	}: Props = $props();
</script>

<section class="py-14 md:py-20 {className}" {...rest}>
	<div class="flex flex-col gap-4 {headerClass}">
		{#if kicker}<p class="figure-kicker">{kicker}</p>{/if}
		<h2 class="text-3xl leading-tight font-semibold tracking-tight">{@render title()}</h2>
		{#if intro}
			<p class="text-base leading-relaxed text-pretty md:text-lg">{@render intro()}</p>
		{/if}
		{#if aside}
			<p class="text-sm leading-relaxed text-muted-foreground">{@render aside()}</p>
		{/if}
	</div>

	{@render children()}
</section>
