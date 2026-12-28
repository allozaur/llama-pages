<script lang="ts">
	import { Button } from '@ggml-org/llama-ui';
	import { RotateCcw } from '@lucide/svelte';

	let { onclick, shown }: { onclick: () => void; shown: boolean } = $props();
</script>

<Button
	type="button"
	variant="ghost"
	size="xs"
	{onclick}
	disabled={!shown}
	class={[
		'shrink-0 self-center text-muted-foreground transition-colors hover:text-foreground motion-reduce:hidden',
		!shown && 'invisible'
	]}
>
	<RotateCcw aria-hidden="true" />
	Replay
</Button>
