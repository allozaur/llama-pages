// The homepage's content, kept apart from the section components.
import type { MacMenuPart, WindowsTrayPart } from '@ggml-org/llama-ui';
import type { LlamaProduct } from '$lib/components/app/misc/LlamaLockup.svelte';
import {
	Braces,
	Code,
	Gauge,
	Image,
	Layers,
	MessageSquare,
	ScrollText,
	Terminal,
	Zap
} from '@lucide/svelte';
import hermesMark from '$lib/assets/clients/hermes.png';
import hermesMarkDark from '$lib/assets/clients/hermes-dark.png';
import piMark from '$lib/assets/clients/pi.svg';
import vscodeMark from '$lib/assets/clients/vscode.png';
import zedMark from '$lib/assets/clients/zed.svg';
import zedMarkDark from '$lib/assets/clients/zed-dark.svg';

// -- "Like OpenAI" clients ----------------------------------------------------
// Each mark links to that app's setup docs for llama.cpp. `markDark` swaps in on dark pages.
export type LandingClientApp = { href: string; mark: string; markDark?: string; name: string };

export const LANDING_CLIENTS: {
	apps?: LandingClientApp[];
	example?: string;
	icon: typeof Terminal;
	label: string;
}[] = [
	{
		apps: [
			{ href: 'https://docs.pi.dev/latest/llama-cpp', mark: piMark, name: 'Pi' },
			{
				href: 'https://hermes-agent.nousresearch.com/docs/integrations/providers#llamacpp--llama-server--cpu--metal-inference',
				mark: hermesMark,
				markDark: hermesMarkDark,
				name: 'Hermes'
			}
		],
		icon: Terminal,
		label: 'Coding agents'
	},
	{
		apps: [
			{
				href: 'https://zed.dev/docs/ai/use-a-local-model#llama-cpp',
				mark: zedMark,
				markDark: zedMarkDark,
				name: 'Zed'
			},
			{ href: 'https://github.com/ggml-org/llama.vscode', mark: vscodeMark, name: 'VS Code' }
		],
		icon: Code,
		label: 'Editors'
	},
	{ example: 'OpenAI-compatible', icon: MessageSquare, label: 'Chat apps' },
	{ example: 'Any OpenAI SDK', icon: Braces, label: 'Your own code' }
];

// -- Menu mock ------------------------------------------------------------------
// `loaded` is the running model. The Mac menu mockup draws `vision` only so far.
export type LandingMenuModel = {
	audio?: boolean;
	brand: string;
	loaded?: boolean;
	name: string;
	params: string;
	size: string;
	vision?: boolean;
};

export const LANDING_MENU_INSTALLED: LandingMenuModel[] = [
	// 4-bit file (IQ4_NL), like the other rows.
	{
		brand: 'Inkling',
		loaded: true,
		name: 'Inkling 2 Mini',
		params: '26B',
		size: '17.6 GB',
		vision: true
	},
	{ brand: 'Qwen', name: 'Qwen 3.8', params: '27B', size: '19.0 GB', vision: true },
	{ brand: 'OpenAI', name: 'GPT-OSS', params: '20B', size: '12.1 GB' }
];

export const LANDING_MENU_RECOMMENDED: LandingMenuModel[] = [
	// The catalog's first recommendation on a fresh install.
	{
		audio: true,
		brand: 'Liquid AI',
		name: 'LFM 3 Omni',
		params: '2B',
		size: '1.8 GB',
		vision: true
	},
	{ audio: true, brand: 'Gemma', name: 'Gemma 4', params: '12B', size: '12.7 GB', vision: true }
];

// Callout number and menu edge for each marked part.
export const LANDING_HERO_MARKS: Partial<
	Record<MacMenuPart | WindowsTrayPart, { n: number; side: 'left' | 'right' }>
> = {
	address: { n: 2, side: 'left' },
	browse: { n: 3, side: 'left' },
	chat: { n: 1, side: 'right' },
	installed: { n: 1, side: 'right' },
	recommended: { n: 3, side: 'left' },
	status: { n: 2, side: 'left' }
};

// Hero arrival order, in steps of the `unveil` stagger (app.css).
export const LANDING_HERO_UNVEIL = {
	badge: 91,
	bar: 41,
	calloutGap: 5,
	callouts: 61,
	headline: 5,
	headlineEnd: 21,
	menu: 51,
	page: 81,
	panel: 41,
	rest: 41
} as const;

// -- Install commands ---------------------------------------------------------------
export const LANDING_BREW_COMMAND = 'brew install --cask llama-app';
export const LANDING_SH_INSTALL = 'curl -LsSf https://llama.app/install.sh | sh';
export const LANDING_CLI_INSTALL = [
	{ command: LANDING_SH_INSTALL, os: 'mac linux other' },
	{ command: 'irm https://llama.app/install.ps1 | iex', os: 'windows' }
];

// The Linux hero's terminal. `#` notes explain each command instead of its real
// output; `marks` puts callout numbers on the line they explain.
export type LandingTerminalLine = {
	kind: 'answer' | 'command' | 'note' | 'prompt';
	text: string;
	marks?: number[];
};

const LANDING_TERMINAL_MODEL = 'ggml-org/LFM3-Omni-2B-GGUF:Q8_0';

// Played once before the tabs; the notes describe what install.sh does.
export const LANDING_TERMINAL_INSTALL: LandingTerminalLine[] = [
	{ kind: 'command', text: LANDING_SH_INSTALL },
	{ kind: 'note', text: '# Checks your GPU: CUDA, ROCm or Vulkan, else the CPU' },
	{ kind: 'note', text: '# Downloads the llama build that fits it' },
	{ kind: 'note', text: '# Installs it to ~/.local/bin/llama' }
];

export const LANDING_TERMINAL_TABS: { command: string; lines: LandingTerminalLine[] }[] = [
	{
		command: 'llama serve',
		lines: [
			{ kind: 'command', text: `llama serve -hf ${LANDING_TERMINAL_MODEL}` },
			{ kind: 'note', text: '# Downloads the model the first time, then loads it' },
			{ kind: 'note', marks: [1], text: '# OpenAI API: http://localhost:9931/v1' },
			{ kind: 'note', marks: [2], text: '# Chat in your browser: http://localhost:9931' }
		]
	},
	{
		command: 'llama cli',
		lines: [
			{ kind: 'command', text: `llama cli -hf ${LANDING_TERMINAL_MODEL}` },
			{ kind: 'note', text: '# Downloads the model the first time, then starts a chat' },
			{ kind: 'prompt', marks: [3], text: 'hello, who are you?' },
			{
				kind: 'answer',
				text: "I'm LFM, the Liquid Foundation Model, built by Liquid AI. I'm designed to run efficiently on devices like phones and laptops."
			},
			{ kind: 'prompt', text: '' }
		]
	}
];

// -- Nothing to set up --------------------------------------------------------
// Mirrors the app's `ModelManager.generatedModelSections` and quant pick: keep in sync.
export const LANDING_TUNED = [
	{ how: 'Highest precision that fits in memory', icon: Gauge, setting: 'Quantization' },
	{ how: 'Only sizes that fit in memory', icon: ScrollText, setting: 'Context size' },
	{ how: 'On for models that understand images', icon: Image, setting: 'Image input' },
	{ how: 'On for models that support it', icon: Zap, setting: 'Speculative decoding' },
	{ how: 'Larger on Macs with 32 GB or more', icon: Layers, setting: 'Batch size' }
];

export const LANDING_EXAMPLE_MODEL =
	LANDING_MENU_INSTALLED.find((m) => m.name === 'Qwen 3.8') ?? LANDING_MENU_INSTALLED[0];

// The example model's download, rounded to whole GB.
export const LANDING_EXAMPLE_MODEL_GB = Math.round(parseFloat(LANDING_EXAMPLE_MODEL.size));
export const LANDING_EXAMPLE_MODEL_SIZE = `${LANDING_EXAMPLE_MODEL_GB} GB`;

// -- Lightweight ---------------------------------------------------------------
// Llama and llama.cpp as their typed lockups.
export const LANDING_SHARED_BY: { name: string; product?: LlamaProduct }[] = [
	{ name: 'Llama', product: 'llama' },
	{ name: 'llama.cpp', product: 'llama.cpp' },
	{ name: 'Other tools' }
];

// -- Models by memory --------------------------------------------------------
// Picks by memory; the tier is computed from the catalog (see LandingModels).
export const LANDING_PICKS = [
	{ family: 'Gemma 4', note: 'Everyday questions, writing, and images' },
	{ family: 'GPT-OSS', note: 'Step-by-step reasoning from OpenAI' },
	{ family: 'Qwen 3.8', note: 'Strong at code, reasoning, and long documents' }
];

// -- API call ------------------------------------------------------------------
export const LANDING_API_CALL = `curl http://localhost:9931/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "ggml-org/gpt-oss-20b-GGUF:MXFP4",
    "messages": [{"role": "user", "content": "Hi!"}]
  }'`;

// -- Without / with diagram ----------------------------------------------------
export const LANDING_DIAGRAM_APPS = ['Chat app', 'Coding agent', 'Your app'];
