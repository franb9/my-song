<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import AudioStartOverlay from '$lib/components/ui/AudioStartOverlay.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>My Song</title>
</svelte:head>

<AudioStartOverlay>
	{@render children()}
</AudioStartOverlay>

<style>
	:global(body) {
		margin: 0;
		padding: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
		background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
		min-height: 100vh;
		color: white;
	}

	:global(*) {
		box-sizing: border-box;
	}
</style>
