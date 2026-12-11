<!-- The cursor the hero story's tours play with: macOS's arrow, its tip at
     its position in the banner, and the ring its click sends out. -->
<script lang="ts" module>
	// Where it is, whether it's on screen, how long its glide there takes
	// (0: it jumps), and whether it's clicking.
	export interface HeroCursor {
		move: number;
		pressed: boolean;
		shown: boolean;
		x: number;
		y: number;
	}
</script>

<script lang="ts">
	let { cursor }: { cursor: HeroCursor } = $props();
</script>

<div
	data-os-only="mac"
	aria-hidden="true"
	style:translate="{cursor.x}px {cursor.y}px"
	data-shown={cursor.shown || undefined}
	data-clicked={cursor.pressed || undefined}
	data-moving={cursor.move > 0 || undefined}
	style:--cursor-move="{cursor.move}ms"
	class="story-cursor pointer-events-none absolute top-0 left-0 z-10"
>
	<span class="click-ring absolute top-0 left-0 size-10 rounded-full border-2 border-white"></span>
	<svg viewBox="0 0 14 21" class="relative h-6 w-auto">
		<path
			d="M1 1L1 17L5 13L8 20L10.5 19L7.5 12L13 12Z"
			fill="black"
			stroke="white"
			stroke-linejoin="round"
			stroke-width="1.2"
		/>
	</svg>
</div>

<style>
	.story-cursor {
		display: none;
	}

	/* Only where the story shows (LandingHeroShot). Glides to its target;
	   fades as it leaves, and presses as it clicks, sending out a ring. */
	@media (min-width: 48rem) and (prefers-reduced-motion: no-preference) {
		:global([data-os='mac']) .story-cursor {
			display: block;
			opacity: 0;
			filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.35));
			transition: opacity 200ms var(--ease-out-quint);
		}

		:global([data-os='mac']) .story-cursor[data-shown] {
			opacity: 1;
		}

		:global([data-os='mac']) .story-cursor[data-moving] {
			transition:
				opacity 200ms var(--ease-out-quint),
				translate var(--cursor-move) cubic-bezier(0.3, 0.7, 0.2, 1);
		}

		svg {
			transform-origin: 0 0;
		}

		.click-ring {
			translate: -50% -50%;
			opacity: 0;
			box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25);
		}

		.story-cursor[data-clicked] svg {
			animation: cursor-click 250ms var(--ease-out-quint);
		}

		.story-cursor[data-clicked] .click-ring {
			animation: click-ring 600ms var(--ease-out-quint);
		}
	}

	@keyframes cursor-click {
		50% {
			scale: 0.85;
		}
	}

	@keyframes click-ring {
		from {
			scale: 0.2;
			opacity: 1;
		}

		to {
			scale: 1.2;
			opacity: 0;
		}
	}
</style>
