<script lang="ts">
	interface Props {
		note: string;
		isBlack: boolean;
		isPressed: boolean;
		shortcut?: string | null;
		onAttack: (note: string) => void;
		onRelease: (note: string) => void;
	}

	let { note, isBlack, isPressed, shortcut = null, onAttack, onRelease }: Props = $props();

	function handleMouseDown(e: MouseEvent) {
		e.preventDefault();
		onAttack(note);
	}

	function handleMouseUp(e: MouseEvent) {
		e.preventDefault();
		onRelease(note);
	}

	function handleMouseLeave(e: MouseEvent) {
		if (isPressed) {
			onRelease(note);
		}
	}

	function handleTouchStart(e: TouchEvent) {
		e.preventDefault();
		onAttack(note);
	}

	function handleTouchEnd(e: TouchEvent) {
		e.preventDefault();
		onRelease(note);
	}
</script>

<button
	class="key"
	class:black={isBlack}
	class:white={!isBlack}
	class:pressed={isPressed}
	onmousedown={handleMouseDown}
	onmouseup={handleMouseUp}
	onmouseleave={handleMouseLeave}
	ontouchstart={handleTouchStart}
	ontouchend={handleTouchEnd}
	aria-label={`Piano key ${note}`}
>
	{#if shortcut}
		<span class="shortcut">{shortcut}</span>
	{/if}
</button>

<style>
	.key {
		position: relative;
		border: none;
		cursor: pointer;
		transition: background-color 0.05s, transform 0.05s;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding-bottom: 0.5rem;
		user-select: none;
		-webkit-user-select: none;
	}

	.white {
		width: 60px;
		height: 200px;
		background: linear-gradient(to bottom, #f5f5f5 0%, #fff 100%);
		border: 1px solid #ccc;
		border-radius: 0 0 6px 6px;
		z-index: 1;
	}

	.white:hover {
		background: linear-gradient(to bottom, #eee 0%, #f8f8f8 100%);
	}

	.white.pressed {
		background: linear-gradient(to bottom, #ddd 0%, #e8e8e8 100%);
		transform: translateY(2px);
	}

	.black {
		width: 40px;
		height: 130px;
		background: linear-gradient(to bottom, #333 0%, #000 100%);
		border: 1px solid #000;
		border-radius: 0 0 4px 4px;
		margin-left: -20px;
		margin-right: -20px;
		z-index: 2;
	}

	.black:hover {
		background: linear-gradient(to bottom, #444 0%, #1a1a1a 100%);
	}

	.black.pressed {
		background: linear-gradient(to bottom, #555 0%, #2a2a2a 100%);
		transform: translateY(2px);
	}

	.shortcut {
		font-size: 0.75rem;
		font-weight: 500;
		opacity: 0.6;
		pointer-events: none;
	}

	.white .shortcut {
		color: #666;
	}

	.black .shortcut {
		color: #999;
	}
</style>
