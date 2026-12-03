<!-- Stored once: three tools pointing at one model file. Drawn with
     positioned borders rather than SVG, so the lines stay 1px. -->
<script lang="ts">
	import LlamaLockup from '../misc/LlamaLockup.svelte';
	import LandingFileRow from './LandingFileRow.svelte';
	import LandingParamsChip from './LandingParamsChip.svelte';
	import { logoFor } from '$lib/assets/logos';
	import {
		LANDING_EXAMPLE_MODEL,
		LANDING_EXAMPLE_MODEL_SIZE,
		LANDING_SHARED_BY
	} from '$lib/constants';
</script>

<div class="flex flex-col items-center">
	<div class="grid w-full grid-cols-3 gap-1.5 text-center">
		{#each LANDING_SHARED_BY as tool (tool.name)}
			<span class="truncate rounded-md site-tile px-1 py-1">
				{#if tool.product}<LlamaLockup product={tool.product} />{:else}{tool.name}{/if}
			</span>
		{/each}
	</div>
	<div aria-hidden="true" class="relative h-7 w-full">
		<!-- Left chip; the line starts on the turn's border so the corner joins. -->
		<div
			class="absolute top-0 right-[calc(50%+8px)] left-[calc((100%-12px)/6)] h-2.5 border-b border-l border-border"
		></div>
		<div class="absolute top-[9px] right-[calc(50%+8px)] bottom-0 w-px bg-border"></div>
		<div class="absolute inset-y-0 left-1/2 w-px bg-border"></div>
		<!-- Right chip: mirrors the left. -->
		<div
			class="absolute top-0 right-[calc((100%-12px)/6)] left-[calc(50%+8px)] h-2.5 border-r border-b border-border"
		></div>
		<div class="absolute top-[9px] bottom-0 left-[calc(50%+8px)] w-px bg-border"></div>
	</div>
	<span class="flex w-full rounded-md site-tile py-1.5 pr-3 pl-2.5">
		<LandingFileRow note="In the Hugging Face cache" size={LANDING_EXAMPLE_MODEL_SIZE}>
			{#snippet icon()}
				<span class="[&_svg]:size-4">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html logoFor(LANDING_EXAMPLE_MODEL.brand)}
				</span>
			{/snippet}
			{#snippet name()}
				{LANDING_EXAMPLE_MODEL.name}
				<LandingParamsChip params={LANDING_EXAMPLE_MODEL.params} />
			{/snippet}
		</LandingFileRow>
	</span>
</div>
