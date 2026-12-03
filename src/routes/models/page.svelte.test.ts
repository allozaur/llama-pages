import Page from './+page.svelte';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';

test('renders bold description markup as strong text', async () => {
	const screen = await render(Page);
	// the description is the card link's sibling, not its child
	const card = screen.container
		.querySelector('a[href="/models/gemma-4"]')
		?.closest('[data-slot="card"]');
	const boldDescription = card?.querySelector('strong');

	expect(boldDescription?.textContent).toBe('agentic models for your laptops');
	expect(boldDescription).not.toHaveClass('text-foreground');
});
