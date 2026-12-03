<!-- One download button per OS; unknown systems get both. The Windows button
     names Windows 11 because the app doesn't install on 10. -->
<script lang="ts">
	import { Button } from '@ggml-org/llama-ui';
	import { resolve } from '$app/paths';
	import appleIcon from '$lib/assets/apple-icon.svg?raw';
	import windowsIcon from '$lib/assets/windows-icon.svg?raw';
</script>

<Button data-os-only="mac other" href={resolve('/download/[os]', { os: 'mac' })} size="lg">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	<span class="mb-0.5">{@html appleIcon}</span>
	Download for Mac
</Button>
<Button data-os-only="windows other" href={resolve('/download/[os]', { os: 'windows' })} size="lg">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html windowsIcon}
	Download for Windows 11
</Button>
