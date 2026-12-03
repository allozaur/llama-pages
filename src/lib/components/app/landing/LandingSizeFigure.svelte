<!-- 4 MB: the two files a user handles (installed app vs. 1 MB download). -->
<script lang="ts">
	import Logo from '../misc/Logo.svelte';
	import LandingFileRow from './LandingFileRow.svelte';
	import { Package } from '@lucide/svelte';
</script>

<div class="flex flex-col gap-4">
	<LandingFileRow name="Llama.dmg" note="Download" size="1 MB">
		{#snippet icon()}
			<span
				class="flex size-8 shrink-0 items-center justify-center rounded-md site-tile text-muted-foreground"
			>
				<Package class="size-4" />
			</span>
		{/snippet}
	</LandingFileRow>
	<LandingFileRow name="Llama.app" note="Installed" size="4 MB">
		{#snippet icon()}
			<span class="flex size-8 shrink-0 items-center justify-center rounded-md site-tile">
				<Logo --logo-height="0.875rem" />
			</span>
		{/snippet}
	</LandingFileRow>
</div>
