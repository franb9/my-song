<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Tone from 'tone';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
	let audioReady = $state(false);

	async function startAudio() {
		await Tone.start();
		audioReady = true;
	}
</script>

{#if !audioReady}
	<div class="overlay">
		<div class="content">
			<h1>My Song</h1>
			<p>Click to enable audio</p>
			<button onclick={startAudio}>Start</button>
		</div>
	</div>
{:else}
	{@render children()}
{/if}

<style>
	.overlay {
		position: fixed;
		inset: 0;
		background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
	}

	.content {
		text-align: center;
		color: white;
	}

	h1 {
		font-size: 3rem;
		margin-bottom: 1rem;
		font-weight: 300;
	}

	p {
		font-size: 1.2rem;
		margin-bottom: 2rem;
		opacity: 0.8;
	}

	button {
		padding: 1rem 3rem;
		font-size: 1.2rem;
		background: #e94560;
		color: white;
		border: none;
		border-radius: 50px;
		cursor: pointer;
		transition: transform 0.2s, box-shadow 0.2s;
	}

	button:hover {
		transform: scale(1.05);
		box-shadow: 0 10px 30px rgba(233, 69, 96, 0.4);
	}

	button:active {
		transform: scale(0.98);
	}
</style>
