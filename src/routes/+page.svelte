<script lang="ts">
	import Piano from '$lib/components/instruments/Piano.svelte';
	import PlaybackControls from '$lib/components/controls/PlaybackControls.svelte';
</script>

<main>
	<h1>My Song</h1>
	<PlaybackControls />
	<Piano />
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2rem;
		gap: 2rem;
	}

	h1 {
		font-size: 2.5rem;
		font-weight: 300;
		margin: 0;
	}
</style>
