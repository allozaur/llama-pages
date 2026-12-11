import type { StorybookConfig } from '@storybook/sveltekit';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const config: StorybookConfig = {
	addons: ['@storybook/addon-svelte-csf', '@storybook/addon-a11y', '@storybook/addon-docs'],
	// also answer to Tailscale MagicDNS names
	core: { allowedHosts: ['localhost', '.ts.net'] },
	framework: '@storybook/sveltekit',
	stories: ['../tests/stories/**/*.mdx', '../tests/stories/**/*.stories.@(js|ts|svelte)'],
	// SvelteKit's Vite serves src only; the stories live in tests
	viteFinal: async (config) => {
		config.server ??= {};
		config.server.fs ??= {};
		config.server.fs.allow = [...(config.server.fs.allow ?? []), resolve(__dirname, '../tests')];

		return config;
	}
};

export default config;
