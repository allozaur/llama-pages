<!-- A model's settings screen with every setting on "Auto". -->
<script lang="ts">
	import LandingMacOr from './LandingMacOr.svelte';
	import LandingModelName from './LandingModelName.svelte';
	import { LANDING_EXAMPLE_MODEL, LANDING_TUNED } from '$lib/constants';
</script>

<div class="site-card flex flex-col gap-4 rounded-xl p-6">
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
		<LandingModelName
			brand={LANDING_EXAMPLE_MODEL.brand}
			class="text-sm font-medium"
			name={LANDING_EXAMPLE_MODEL.name}
			params={LANDING_EXAMPLE_MODEL.params}
		/>
		<!-- Llama Sans glyph U+E001, the icon's form for running text. -->
		<span class="text-xs text-muted-foreground">
			Chosen by <span class="whitespace-nowrap">&#xE001; Llama,</span>
			for your <LandingMacOr other="computer" />
		</span>
	</div>

	<!-- A list rather than a <dl>, which can't hold the icons and pills. -->
	<ul class="divide-y divide-(--site-line) rounded-lg site-tile">
		{#each LANDING_TUNED as t (t.setting)}
			<li class="flex items-center gap-3 px-4 py-3">
				<span
					aria-hidden="true"
					class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground/6"
				>
					<t.icon class="size-4 text-muted-foreground" />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block text-sm font-medium">{t.setting}</span>
					<span class="block text-sm text-muted-foreground">{t.how}</span>
				</span>
				<!-- Hidden from screen readers: the header already says Llama chose. -->
				<span
					aria-hidden="true"
					class="shrink-0 rounded-md border border-line-info-soft bg-surface-info px-1.5 py-0.5 font-mono text-[11px] text-(--fill-info)"
					>Auto</span
				>
			</li>
		{/each}
	</ul>
</div>
