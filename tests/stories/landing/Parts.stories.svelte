<script lang="ts" module>
	import { Package } from '@lucide/svelte';
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import {
		LandingArrowLink,
		LandingCheckItem,
		LandingCommand,
		LandingDownloadButtons,
		LandingFileRow,
		LandingMacOr,
		LandingMarker,
		LandingModelName,
		LandingParamsChip,
		LandingSectionHeader,
		LandingUseCard,
		LandingWire
	} from '$lib/components/app';

	// the pieces the sections are built from, to reuse in new ones
	const { Story } = defineMeta({
		parameters: { layout: 'padded' },
		title: 'Website/Landing/Parts'
	});
</script>

<Story asChild name="Section header">
	<LandingSectionHeader>
		{#snippet title()}A great model for every <LandingMacOr other="computer" />{/snippet}
		Llama suggests one that fits when you open it. Here's where to start.
		{#snippet aside()}An aside in small print, for some readers.{/snippet}
	</LandingSectionHeader>
</Story>

<Story asChild name="Use card">
	<div class="max-w-md">
		<LandingUseCard kicker="For your apps" like="like the OpenAI API" title="API">
			<div class="rounded-panel site-tile p-4 text-sm">The card's picture</div>
			{#snippet footnote()}Small print on how to get to it.{/snippet}
		</LandingUseCard>
	</div>
</Story>

<Story asChild name="Command">
	<div class="flex max-w-md flex-col items-start gap-4">
		<LandingCommand text="curl -LsSf https://llama.app/install.sh | sh" />
		<LandingCommand compact text="brew install --cask llama-app" />
	</div>
</Story>

<Story asChild name="Download buttons">
	<div class="flex flex-col items-start gap-3 sm:flex-row"><LandingDownloadButtons /></div>
</Story>

<Story asChild name="Model name">
	<div class="flex flex-col items-start gap-3 text-sm">
		<LandingModelName brand="Qwen" class="font-medium" name="Qwen3.8" params="27B" />
		<LandingModelName
			brand="Gemma"
			class="rounded-control site-tile py-1 pr-3 pl-1"
			name="gemma-4"
			params="E4B"
		/>
		<LandingParamsChip params="20B" />
	</div>
</Story>

<Story asChild name="File row">
	<div class="max-w-xs text-xs">
		<LandingFileRow name="Llama.dmg" note="Download" size="1 MB">
			{#snippet icon()}
				<span
					class="rounded-control flex size-8 shrink-0 items-center justify-center site-tile text-muted-foreground"
				>
					<Package class="size-4" />
				</span>
			{/snippet}
		</LandingFileRow>
	</div>
</Story>

<Story asChild name="Check list and links">
	<div class="flex max-w-md flex-col gap-4">
		<ul class="flex flex-col gap-2 text-sm">
			<LandingCheckItem>OpenAI- and Anthropic-compatible endpoints</LandingCheckItem>
			<LandingCheckItem>Streaming, tool calling, structured output, vision</LandingCheckItem>
		</ul>
		<div class="flex gap-6">
			<LandingArrowLink href="#" small>API reference</LandingArrowLink>
			<LandingArrowLink href="#">Browse models</LandingArrowLink>
		</div>
	</div>
</Story>

<Story asChild name="Marker and wire">
	<div class="flex w-24 flex-col items-center gap-2">
		<LandingMarker n={1} />
		<LandingWire />
		<LandingMarker n={2} />
	</div>
</Story>
