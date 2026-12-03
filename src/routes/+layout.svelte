<script lang="ts">
	import '../app.css';
	import { dev } from '$app/environment';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { DevOsSwitcher, SeoMetadata, SiteHeader } from '$lib/components/app';
	import { LANDING_HERO_UNVEIL } from '$lib/constants';
	import * as deviceStore from '$lib/stores/device/index.svelte';
	import { ModeWatcher } from 'mode-watcher';
	import { onMount } from 'svelte';

	let { children } = $props();

	const NAVIGATED_ATTRIBUTE = 'data-navigated';

	// Auxiliary pages are dead ends people are redirected to, not places to
	// navigate from, so they render without the site chrome. If this list ever
	// grows past a couple of entries, move the header into a (site) route group
	// instead.
	const CHROMELESS_ROUTES = ['/subscribed'];

	// Trailing slash stripped because whether one is present depends on the
	// host, not on us -- Mailcoach redirects to the bare /subscribed, but a
	// host that normalises to /subscribed/ would otherwise show the header.
	const showHeader = $derived(
		!CHROMELESS_ROUTES.includes(page.url.pathname.replace(/\/$/, '') || '/')
	);

	// Skip the entrance animations on client-side navigation.
	onNavigate(() => {
		document.documentElement.toggleAttribute(NAVIGATED_ATTRIBUTE, true);
	});

	const isHome = $derived(page.url.pathname === '/');

	onMount(() => {
		try {
			deviceStore.init();
		} catch (e) {
			console.error('[device] init failed:', e);
		}
	});
</script>

{#if showHeader}
	<!-- On the homepage the header fades in after the hero. -->
	<div style:--unveil-step={LANDING_HERO_UNVEIL.page} class={{ 'unveil-fade': isHome }}>
		<SiteHeader />
	</div>
{/if}

<SeoMetadata />

<ModeWatcher />

{@render children()}

{#if dev}
	<DevOsSwitcher />
{/if}
