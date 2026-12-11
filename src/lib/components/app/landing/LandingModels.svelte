<!-- 6. Models by memory tier, on the catalog's own cards. -->
<script lang="ts">
	import LandingArrowLink from './LandingArrowLink.svelte';
	import LandingMacOr from './LandingMacOr.svelte';
	import LandingSectionHeader from './LandingSectionHeader.svelte';
	import { ModelFamilyCard, summarizeSizes } from '@ggml-org/llama-ui';
	import { resolve } from '$app/paths';
	import { families, makerOrgFor, minMemGB, paramsFor, slugify } from '$lib/catalog';
	import { LANDING_PICKS } from '$lib/constants';

	// From the catalog, so it can't drift from what the app decides.
	const picks = LANDING_PICKS.flatMap((p) => {
		const f = families.find((f) => f.name === p.family);

		return f ? [{ ...p, f }] : [];
	});
</script>

<section class="py-20">
	<LandingSectionHeader>
		{#snippet title()}A great model for every <LandingMacOr other="computer" />{/snippet}
		Llama suggests one that fits when you open it. Here's where to start.
	</LandingSectionHeader>

	<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
		{#each picks as p (p.family)}
			<ModelFamilyCard
				class="site-card"
				description={p.note}
				href={resolve(`/models/${slugify(p.f.name)}`)}
				memGb={minMemGB(p.f)}
				name={p.f.name}
				org={makerOrgFor(p.f) ?? 'ggml-org'}
				sizes={summarizeSizes(p.f.sizes.map(paramsFor))}
			/>
		{/each}
	</div>

	<LandingArrowLink class="mt-8" href={resolve('/models')}>Browse models</LandingArrowLink>
</section>
