<!-- Marks a model already in the visitor's Llama as loaded or downloaded. -->
<script lang="ts">
	import { Badge } from '@ggml-org/llama-ui';
	import { Check } from '@lucide/svelte';
	import { localModelLabel } from '$lib/models/local-models';

	let { loaded = false, quants }: { loaded?: boolean; quants?: string } = $props();
</script>

<Badge
	class={['font-normal', !loaded && 'before:hidden']}
	title="{localModelLabel(loaded)}{quants ? `: ${quants}` : ''}"
	variant="success"
>
	{#if loaded}
		Loaded
	{:else}
		<Check aria-hidden="true" strokeWidth={2.5} />
		Downloaded
	{/if}
</Badge>
