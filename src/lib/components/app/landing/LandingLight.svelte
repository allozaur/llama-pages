<!-- 5. Lightweight. The 5-minute unload is the app's default
     (`UserSettings.sleepIdleTime`); keep in sync. Mac and "other" only. -->
<script lang="ts">
	import LandingFeatureCard from './LandingFeatureCard.svelte';
	import LandingIdleFigure from './LandingIdleFigure.svelte';
	import LandingSectionHeader from './LandingSectionHeader.svelte';
	import LandingSizeFigure from './LandingSizeFigure.svelte';
	import LandingStorageFigure from './LandingStorageFigure.svelte';
</script>

<section data-os-only="mac other" class="py-20">
	<LandingSectionHeader title="Light enough to forget it's there">
		Local AI has a reputation for eating disk space and memory. Llama keeps both to a minimum.
	</LandingSectionHeader>
	<!-- Three across only from lg; narrower cards truncate the drawings. -->
	<div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
		<LandingFeatureCard
			body="A native Mac app, and just a 1 MB download — smaller than a photo."
			title="4 MB app"
		>
			{#snippet art()}<LandingSizeFigure />{/snippet}
		</LandingFeatureCard>
		<LandingFeatureCard
			body="Kept in the Hugging Face cache, shared with llama.cpp and other tools."
			title="Each model stored once"
		>
			{#snippet art()}<LandingStorageFigure />{/snippet}
		</LandingFeatureCard>
		<LandingFeatureCard
			body="Models load when something asks for one and unload after 5 minutes idle."
			title="Nothing loaded when idle"
		>
			{#snippet art()}<LandingIdleFigure />{/snippet}
		</LandingFeatureCard>
	</div>
</section>
