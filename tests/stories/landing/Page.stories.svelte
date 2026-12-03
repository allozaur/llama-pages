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

	// the homepage's sections in the page's order, without the site's header:
	// switch the OS in the toolbar to see what each visitor gets
	const { Story } = defineMeta({
		parameters: { page: true },
		title: 'Website/Landing/Page'
	});
</script>

<Story asChild name="Landing page">
	<LandingHero />
	<LandingHeroShot />
	<LandingPlatform />
	<LandingSetup />
	<LandingLight />
	<LandingModels />
	<LandingBuild />
	<LandingGetStarted />
</Story>
