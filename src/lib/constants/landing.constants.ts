// The homepage's content, kept apart from the section components.
import type { MacMenuPart, WindowsTrayPart } from '@ggml-org/llama-ui';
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
import type { LlamaProduct } from '$lib/components/app/misc/LlamaLockup.svelte';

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
// Rows as Llama for Mac 0.51 shows them, also used by the Windows tray;
// `loaded` models are in memory, `about` is the tray's catalog line.
export type LandingMenuModel = {
	about?: string;
	audio?: boolean;
	brand: string;
	ctx?: string;
	loaded?: boolean;
	name: string;
	params: string;
	quant: string;
	size: string;
	tags?: string[];
	vision?: boolean;
};

export const LANDING_MENU_INSTALLED: LandingMenuModel[] = [
	{
		audio: true,
		brand: 'Liquid AI',
		ctx: '64k',
		loaded: true,
		name: 'LFM 3 Omni',
		params: '2B',
		quant: 'BF16',
		size: '4.4 GB',
		vision: true
	},
	{
		brand: 'Qwen',
		ctx: '256k',
		loaded: true,
		name: 'Qwen 4',
		params: '35B-A3B',
		quant: 'Q8_0',
		size: '60.3 GB',
		tags: ['MTP'],
		vision: true
	},
	{
		brand: 'Inkling',
		name: 'Inkling 2 Mini',
		params: '26B-A3B',
		quant: 'Q8_0',
		size: '27.8 GB',
		vision: true
	}
];

export const LANDING_MENU_RECOMMENDED: LandingMenuModel[] = [
	{
		about: 'Google’s most capable open agentic models for your laptops.',
		brand: 'Gemma',
		name: 'Gemma 4',
		params: '31B',
		quant: 'Q8_0',
		size: '33.4 GB',
		vision: true
	},
	{
		about: 'Alibaba’s multimodal mid-sized models for coding and research.',
		brand: 'Qwen',
		name: 'Qwen 3.8',
		params: '27B',
		quant: 'Q8_0',
		size: '28.6 GB',
		vision: true
	},
	{
		about: 'Meta’s local model to run on your laptop powering always-on agents.',
		brand: 'Meta',
		name: 'Muse Glimmer',
		params: '30B',
		quant: 'Q8_0',
		size: '29.6 GB',
		vision: true
	}
];

export type LandingCatalogModel = Pick<LandingMenuModel, 'about' | 'brand' | 'name' | 'params'>;

// More of the catalog for the Windows tray, whose card is taller.
export const LANDING_TRAY_MORE: LandingCatalogModel[] = [
	{
		about: 'Liquid AI’s tiny agent model for assistants, with 256K context.',
		brand: 'Liquid AI',
		name: 'LFM 3',
		params: '1.7B'
	},
	{
		about: 'NVIDIA’s efficient long-context model for local agents.',
		brand: 'NVIDIA',
		name: 'Nemotron 3.5 Lightning',
		params: '30B-A3B'
	}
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

// The hero's call-to-action buttons: 48px, taller than Llama UI's largest
// (size="lg", 40px), to match the Microsoft Store badge.
export const LANDING_CTA_CLASS = 'h-12 px-6';

// Hero arrival order, in steps of the `unveil` stagger (app.css): everything
// fades in at once, then the menu opens and its callouts follow.
export const LANDING_HERO_UNVEIL = {
	calloutGap: 10,
	callouts: 40,
	headline: 4,
	menu: 24,
	page: 4,
	rest: 4
} as const;

// The hero's story (Mac, md and up): its chapters, a section each under the
// hero, whose scenes play as they come into view.
//
// The chat chapter opens with the menu still up. A cursor comes in from the
// right edge, `cursorRise` px below its target, over `cursorMoveMs`, clicks
// Open chat, which opens the window, and is gone `cursorLingerMs` later;
// scrolling the chapter out of view undoes it. `enterMs` is the frame it waits
// at the edge, so it glides from there.
export const LANDING_HERO_STORY = {
	cursorLingerMs: 500,
	cursorMoveMs: 550,
	cursorRise: 160,
	enterMs: 50
} as const;

// The scenes: Llama's menu, open before the chat chapter's click, the chat
// in a browser window, the apps on the API, a model's page on the Hub, a
// model's settings as Llama picks them, and what keeps Llama light.
export type LandingHeroScene = 'menu' | 'chat' | 'apps' | 'hub' | 'setup' | 'light';

export const LANDING_HERO_CHAPTERS: {
	body: string;
	/** Its name in the URL's hash: the page opens on it, and keeps it as it scrolls. */
	hash: string;
	kicker?: string;
	/** Muted text before the title. */
	lead?: string;
	/** Muted text after the title, read on from it. */
	like?: string;
	scene: Exclude<LandingHeroScene, 'menu'>;
	title: string;
}[] = [
	{
		body: 'Open the chat from Llama’s menu and talk to any model in your browser. It all runs on your Mac, with nothing to set up.',
		hash: 'chat',
		kicker: 'For you',
		like: 'like ChatGPT or Claude',
		scene: 'chat',
		title: 'Chat'
	},
	{
		body: 'Llama serves the OpenAI API at localhost:9931/v1, so the coding agents, editors, and scripts that work with OpenAI work with your models too.',
		hash: 'api',
		kicker: 'For your apps',
		lead: 'OpenAI-compatible',
		scene: 'apps',
		title: 'API'
	},
	{
		body: 'Add a model from Hugging Face once. The chat, the API, and every app on it use the same copy.',
		hash: 'models',
		kicker: 'Your models',
		like: 'you download once and use everywhere',
		scene: 'hub',
		title: 'Models'
	},
	{
		body: 'Llama checks your Mac and sets up each model to run well on it, based on how llama.cpp actually works. You only pick which model to talk to.',
		hash: 'setup',
		kicker: 'Set up for you',
		like: 'to set up',
		scene: 'setup',
		title: 'Nothing'
	},
	{
		body: 'Local AI has a reputation for eating disk space and memory. Llama keeps both to a minimum.',
		hash: 'light',
		kicker: 'Lightweight',
		like: 'to forget it’s there',
		scene: 'light',
		title: 'Light enough'
	}
];

// The chat scene's stories, each an exchange about a private document: the
// `attachment` already in the form, the question typed and the answer
// streamed. `label` names it on the pill under the window that picks it.
export const LANDING_HERO_CHAT_STORIES = [
	{
		answer:
			'Your lease runs until 31 August 2027.\n\nTo move out then, give written notice by 30 June, two months ahead (section 12).\nIf you say nothing, it renews for another 12 months at the same rent (section 13).\nYour €1,800 deposit comes back within 30 days of handing over the keys (section 5).',
		attachment: { kind: 'PDF', name: 'Apartment lease.pdf' },
		label: 'Lease',
		question: 'When does my lease end, and how much notice do I have to give?'
	},
	{
		answer:
			'You spent €87.44 on subscriptions in November.\n\nStreaming: €31.97 across three services.\nSoftware: €34.48, most of it one design tool.\nNews and a gym app: €20.99.\n\nTwo of the streaming services overlap; dropping one saves €11.99 a month.',
		attachment: { kind: 'CSV', name: 'Bank statement, November.csv' },
		label: 'Bank statement',
		question: 'How much did I spend on subscriptions last month?'
	},
	{
		answer:
			'Three things, all from Monday’s sync:\n\nSend the revised budget to Dana by Wednesday.\nReview the onboarding draft before Thursday’s call.\nBook the venue for the March offsite.\n\nThe budget is the only one with a hard deadline.',
		attachment: { kind: 'Markdown', name: 'Team sync notes.md' },
		label: 'Meeting notes',
		question: 'What did I promise to do this week?'
	},
	{
		answer:
			'Two of the 24 values are flagged, both mildly:\n\nVitamin D: 22 ng/mL, below the 30–100 range.\nLDL cholesterol: 138 mg/dL, above the 100 target.\n\nEverything else is in range. The report suggests a follow-up in six months, which is worth raising with your doctor.',
		attachment: { kind: 'PDF', name: 'Lab results.pdf' },
		label: 'Lab results',
		question: 'Which of my results are outside the normal range?'
	}
] as const;

// How an exchange plays once the window opens: the question is typed,
// `typeMs` a character, sent after `sendPause`, and the answer streams in
// `tokenMs` a word after `thinkMs`. All in ms; `start` waits for the window.
export const LANDING_HERO_CHAT_TURN = {
	sendPause: 400,
	start: 900,
	thinkMs: 700,
	tokenMs: 45,
	typeMs: 45
} as const;

// The models chapter, after Hugging Face's model page (huggingface.co, as of
// December 2026). Its tour, in ms: `start` after the chapter opens the view
// zooms in on Use this model over `zoomMs`; the cursor comes in over
// `useMoveMs`, clicks it, and `menuPause` later glides over `pickMoveMs` to
// Llama under Local Apps, rests `hoverMs` and clicks it. The view zooms back
// out, the page staying to the end, and the menu bar shows Llama's download
// tooltip over it; `iconPause` later the cursor
// glides over `iconMoveMs` to Llama's item and clicks it, which opens the
// menu on the download as the app shows it (Installed): estimating for
// `estimateMs`, downloading over `progressMs` at `speeds` (MB/s, a second
// each), and verifying for `verifyMs` before it's installed, Llama's item
// then showing a check for `doneMs`.
export const LANDING_HERO_HUB = {
	doneMs: 2000,
	estimateMs: 800,
	hoverMs: 150,
	iconMoveMs: 700,
	iconPause: 600,
	menuPause: 500,
	pickMoveMs: 500,
	progressMs: 4500,
	speeds: [42, 58, 72, 66, 71],
	start: 700,
	useMoveMs: 600,
	verifyMs: 1200,
	zoomMs: 650
} as const;

// How the page is framed: zoomed in `scale` times, with Use this model at
// `focusX`, `focusY` of the window.
export const LANDING_HERO_HUB_VIEW = {
	focusX: 0.7,
	focusY: 0.16,
	scale: 1.9
} as const;

// The model the models chapter adds, from its page on the Hub.
export const LANDING_HERO_HUB_REPO = 'ggml-org/LFM3-1.7B-GGUF';

// The model the tour downloads from that page, as Llama's menu lists it.
export const LANDING_HERO_HUB_MODEL: LandingMenuModel = {
	brand: 'Liquid AI',
	ctx: '4k',
	name: 'LFM 3',
	params: '1.7B',
	quant: 'Q4_K_M',
	size: '1.1 GB'
};

// The Hub page's screenshots (src/lib/assets/hub: the page, and Use this
// model's menu open), taken at `width` by `height`, 2x, in light mode, and
// where in them the cursor clicks: Use this model, and Llama in its menu.
export const LANDING_HERO_HUB_SHOT = {
	height: 1100,
	pick: { height: 32, left: 1039, top: 395, width: 224 },
	use: { height: 30, left: 1117, top: 200, width: 147 },
	width: 1280
} as const;

// How far the models chapter's tour has got: the page, zoomed in on Use this
// model, its menu open, the cursor on Llama, Llama's download tooltip, and
// Llama's menu with the download's progress.
export type LandingHeroHubStep = 'page' | 'zoom' | 'menu' | 'hover' | 'download' | 'progress';

// The server's address, as Pi's llama.cpp docs set it (LLAMA_BASE_URL).
export const LANDING_API_BASE_URL = 'http://127.0.0.1:9931';

// Hermes on Llama in the API scene, after its Local Models settings (Hermes
// Agent 1.0, December 2026): its setup card, then the llama.cpp runtime it
// found and the first `model` it offers. Its tour starts at `start`: the
// cursor clicks Let me choose, and `pause` later Turn on, `moveMs` a glide.
export type LandingHeroHermesStage = 'setup' | 'ready' | 'running';
export const LANDING_HERO_HERMES = {
	build: 'b12969',
	model: {
		about: 'Mixture-of-experts with engram memory and multi-token prediction; sees images',
		name: 'Qwen4 35B-A3B',
		size: '30.7 GB',
		tags: ['Fits your GPU', 'Full 1024K context', 'Sees images']
	},
	moveMs: 550,
	pause: 400,
	setup: { name: 'Qwen3.8 Flash Next', size: '91.9 GB' },
	start: 500
} as const;

// Zed on Llama in the API scene, in screenshots of its settings window (1690
// by 1410): General, AI, the LLM providers list, llama.cpp's page. Its tour
// starts at `start`: the cursor clicks AI, LLM Providers' Configure, then,
// once the list has scrolled for `scrollMs`, llama.cpp's Configure; `moveMs`
// a glide, `pause` between steps. As fractions of the window: where the
// `list` scrolls (and by how much of its own height), and the `spots` to
// click, each [x, y].
export type LandingHeroZedStage = 'general' | 'ai' | 'providers' | 'scrolled' | 'llama';

export const LANDING_HERO_ZED = {
	list: {
		height: 1281 / 1410,
		left: 465 / 1690,
		scroll: 1656 / 2937,
		top: 123 / 1410,
		width: 1195 / 1690
	},
	moveMs: 550,
	pause: 600,
	scrollMs: 700,
	spots: {
		ai: [150 / 1690, 800 / 1410],
		configure: [1538 / 1690, 264 / 1410],
		providers: [1538 / 1690, 953 / 1410]
	},
	start: 500
} as const;

// Pi on Llama in the API scene, as Pi 1.7 draws it in a terminal: /llama
// lists the server's `models`, and the arrow stops on the one at `pick`. In
// ms: commands are typed `typeMs` a character with `pauseMs` between steps,
// and the list's arrow moves a row every `rowMs`.
export const LANDING_HERO_PI = {
	command: '/llama',
	models: [
		'ggml-org/Inkling-2-Mini-GGUF:Q8_0',
		'ggml-org/LFM3-1.7B-GGUF:Q4_K_M',
		'ggml-org/LFM3-Omni-2B-GGUF:BF16',
		'ggml-org/Qwen4-35B-A3B-GGUF:Q8_0'
	],
	pauseMs: 350,
	pick: 3,
	rowMs: 280,
	typeMs: 20,
	version: 'v1.7.0'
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

export const LANDING_TERMINAL_TABS: { command: string; lines: LandingTerminalLine[] }[] = [
	{
		command: 'llama serve',
		lines: [
			// The server's own log, as llama serve prints it (build 13112).
			{ kind: 'command', marks: [1], text: `llama serve -hf ${LANDING_TERMINAL_MODEL}` },
			{ kind: 'note', text: '0.00.000.389 I srv  llama_server: initializing ...' },
			{
				kind: 'note',
				text: `0.01.014.541 I srv    load_model: loading model '${LANDING_TERMINAL_MODEL}'`
			},
			{ kind: 'note', text: '0.02.577.874 I srv  server_run_i: model loaded' },
			{
				kind: 'note',
				marks: [2],
				text: '0.02.577.933 I srv  server_on_li: listening on http://127.0.0.1:9931'
			}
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
export const LANDING_EXAMPLE_MODEL =
	LANDING_MENU_INSTALLED.find((m) => m.name === 'Qwen 4') ?? LANDING_MENU_INSTALLED[0];

// The example model's download, rounded to whole GB.
export const LANDING_EXAMPLE_MODEL_GB = Math.round(parseFloat(LANDING_EXAMPLE_MODEL.size));
export const LANDING_EXAMPLE_MODEL_SIZE = `${LANDING_EXAMPLE_MODEL_GB} GB`;

// A setting, and what Llama picks for the example model on a Mac with room
// for it: one of `choices`, the `picked` one, or on and off where there are
// none. The ranges first, the switches last.
export type LandingTuned = {
	choices?: readonly string[];
	how: string;
	icon: typeof Gauge;
	picked?: number;
	setting: string;
	value: string;
};

export const LANDING_TUNED: LandingTuned[] = [
	{
		choices: ['Q4_K_M', 'Q6_K', 'Q8_0', 'BF16'],
		how: 'Highest precision that fits in memory',
		icon: Gauge,
		picked: 2,
		setting: 'Quantization',
		value: LANDING_EXAMPLE_MODEL.quant
	},
	{
		choices: ['32k', '64k', '128k', '256k'],
		how: 'Only sizes that fit in memory',
		icon: ScrollText,
		picked: 3,
		setting: 'Context size',
		value: LANDING_EXAMPLE_MODEL.ctx ?? ''
	},
	{
		choices: ['Standard', 'Larger'],
		how: 'Larger on Macs with 32 GB or more',
		icon: Layers,
		picked: 1,
		setting: 'Batch size',
		value: 'Larger'
	},
	{ how: 'On for models that understand images', icon: Image, setting: 'Image input', value: 'On' },
	{ how: 'On for models that support it', icon: Zap, setting: 'Speculative decoding', value: 'On' }
];

// The app's download and its size installed.
export const LANDING_APP_SIZE = { download: '1 MB', installed: '4 MB' };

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
