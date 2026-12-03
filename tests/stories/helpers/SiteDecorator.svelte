<!-- What the site's layout gives a page, for a story: the light or dark mode
     (mode-watcher, as the site keeps it), the visitor's OS on <html> for the
     `data-os-only` switches, and, for a section, the page's column. -->
<script lang="ts">
	import { ModeWatcher } from 'mode-watcher';
	import type { Component } from 'svelte';

	interface Props {
		children: Component;
		os: string;
		/** Set the story in the page's column, as the homepage's <main>. */
		page?: boolean;
	}

	let { children: Story, os, page = false }: Props = $props();

	$effect(() => {
		document.documentElement.dataset.os = os;
	});
</script>

<ModeWatcher />

{#if page}
	<main class="mx-auto w-full max-w-6xl px-6 md:px-12"><Story /></main>
{:else}
	<Story />
{/if}
