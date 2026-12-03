<!-- A fact's card; the drawing is pinned to the bottom so it keeps its height. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		body: string;
		/** The fact's drawing; hidden from screen readers, as the text says it. */
		art: Snippet;
	}

	let { art, body, title }: Props = $props();
</script>

<div class="site-card flex flex-col gap-8 rounded-xl p-6">
	<div>
		<h3 class="font-semibold">{title}</h3>
		<p class="mt-1 leading-relaxed text-foreground/70">{body}</p>
	</div>
	<div aria-hidden="true" class="mt-auto text-xs">
		{@render art()}
	</div>
</div>
