import '../src/app.css';
import SiteDecorator from '../tests/stories/helpers/SiteDecorator.svelte';
import type { Preview } from '@storybook/sveltekit';

const preview: Preview = {
	decorators: [
		(story, context) => ({
			Component: SiteDecorator,
			props: { children: story, os: context.globals.os, page: context.parameters.page }
		})
	],
	globalTypes: {
		// drives `[data-os-only]` (app.css)
		os: {
			description: "The visitor's OS",
			toolbar: {
				dynamicTitle: true,
				icon: 'browser',
				items: [
					{ title: 'Mac', value: 'mac' },
					{ title: 'Windows', value: 'windows' },
					{ title: 'Linux', value: 'linux' },
					{ title: 'Other', value: 'other' }
				],
				title: 'OS'
			}
		}
	},
	initialGlobals: { os: 'mac' },
	parameters: {
		a11y: { test: 'todo' },
		backgrounds: { disabled: true },
		controls: { disable: true },
		layout: 'fullscreen',
		options: {
			storySort: {
				order: ['Website', ['Landing', ['Page', 'Sections', 'Figures', 'Parts']]]
			}
		}
	}
};

export default preview;
