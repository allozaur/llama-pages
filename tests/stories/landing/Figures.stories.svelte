<script lang="ts" module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import {
		LandingBundleFigure,
		LandingFeatureCard,
		LandingIdleFigure,
		LandingSettingsCard,
		LandingSizeFigure,
		LandingStorageFigure
	} from '$lib/components/app';

	// the drawings the sections show, each at the width the page gives it
	const { Story } = defineMeta({
		parameters: { layout: 'padded' },
		title: 'Website/Landing/Figures'
	});
</script>

<Story asChild name="App size">
	<div class="max-w-sm">
		<LandingFeatureCard
			body="A native Mac app, and just a 1 MB download — smaller than a photo."
			title="4 MB app"
		>
			{#snippet art()}<LandingSizeFigure />{/snippet}
		</LandingFeatureCard>
	</div>
</Story>

<Story asChild name="Stored once">
	<div class="max-w-sm">
		<LandingFeatureCard
			body="Kept in the Hugging Face cache, shared with llama.cpp and other tools."
			title="Each model stored once"
		>
			{#snippet art()}<LandingStorageFigure />{/snippet}
		</LandingFeatureCard>
	</div>
</Story>

<Story asChild name="Unloaded when idle">
	<div class="max-w-sm">
		<LandingFeatureCard
			body="Models load when something asks for one and unload after 5 minutes idle."
			title="Nothing loaded when idle"
		>
			{#snippet art()}<LandingIdleFigure />{/snippet}
		</LandingFeatureCard>
	</div>
</Story>

<Story asChild name="Settings">
	<div class="max-w-lg"><LandingSettingsCard /></div>
</Story>

<Story asChild name="Nothing to bundle">
	<div class="max-w-5xl"><LandingBundleFigure /></div>
</Story>
