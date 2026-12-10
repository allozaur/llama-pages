<script lang="ts" module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import {
		LandingBuild,
		LandingGetStarted,
		LandingHero,
		LandingHeroShot,
		LandingLight,
		LandingModels,
		LandingPlatform,
		LandingSetup
	} from '$lib/components/app';

	// each of the homepage's sections on its own, in the page's column, in the
	// page's order (see routes/+page.svelte for the question each answers)
	const { Story } = defineMeta({
		parameters: { page: true },
		title: 'Website/Landing/Sections'
	});
</script>

<Story asChild name="Hero"><LandingHero /></Story>
<Story asChild name="Hero shot"><LandingHeroShot /></Story>
<Story asChild name="Like OpenAI"><LandingPlatform /></Story>
<Story asChild name="Nothing to set up"><LandingSetup /></Story>
<Story asChild name="Light enough"><LandingLight /></Story>
<Story asChild name="Models"><LandingModels /></Story>
<Story asChild name="Build on Llama"><LandingBuild /></Story>
<Story asChild name="Get started"><LandingGetStarted /></Story>
