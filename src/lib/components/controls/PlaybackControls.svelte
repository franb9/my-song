<script lang="ts">
	import { audioEngine } from '$lib/audio/AudioEngine.svelte';
	import { songStore } from '$lib/stores/song.svelte';
	import { saveSongToFile, loadSongFromFile } from '$lib/utils/file-io';

	const isRecording = $derived(audioEngine.isRecording);
	const isPlaying = $derived(audioEngine.isPlaying);
	const isPaused = $derived(audioEngine.isPaused);
	const playbackPosition = $derived(audioEngine.playbackPosition);
	const hasRecording = $derived(songStore.song.duration > 0);
	const songDuration = $derived(songStore.song.duration);
	const eventCount = $derived(
		songStore.tracks.reduce((sum, track) => sum + track.events.length, 0)
	);

	// Format time in mm:ss.ms format
	function formatTime(ms: number): string {
		const totalSeconds = Math.floor(ms / 1000);
		const minutes = Math.floor(totalSeconds / 60);
		const seconds = totalSeconds % 60;
		const centiseconds = Math.floor((ms % 1000) / 10);
		return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
	}

	function handleRecord() {
		if (isRecording) {
			audioEngine.stopRecording();
		} else {
			// Stop playback before recording
			if (isPlaying || isPaused) {
				audioEngine.stopSong();
			}
			audioEngine.startRecording();
		}
	}

	function handlePlayPause() {
		if (isPlaying) {
			audioEngine.pauseSong();
		} else {
			audioEngine.playSong();
		}
	}

	function handleStop() {
		audioEngine.stopSong();
	}

	function handleClear() {
		if (confirm('Clear all recorded notes?')) {
			audioEngine.stopSong();
			songStore.clearAllTracks();
		}
	}

	function handleSeek(event: Event) {
		const input = event.target as HTMLInputElement;
		const position = parseFloat(input.value);
		audioEngine.seekTo(position);
	}

	function handleSave() {
		saveSongToFile(songStore.song);
	}

	async function handleLoad() {
		const song = await loadSongFromFile();
		if (song) {
			audioEngine.stopSong();
			songStore.setSong(song);
		}
	}
</script>

<div class="controls">
	<div class="transport">
		<button
			class="control-btn record"
			class:recording={isRecording}
			onclick={handleRecord}
			disabled={isPlaying}
			aria-label={isRecording ? 'Stop recording' : 'Start recording'}
		>
			<span class="record-icon"></span>
			{isRecording ? 'Stop' : 'Record'}
		</button>

		<button
			class="control-btn play"
			onclick={handlePlayPause}
			disabled={!hasRecording || isRecording}
			aria-label={isPlaying ? 'Pause' : 'Play'}
		>
			<span class="play-icon" class:paused={isPlaying}></span>
			{isPlaying ? 'Pause' : 'Play'}
		</button>

		<button
			class="control-btn stop"
			onclick={handleStop}
			disabled={!isPlaying && !isPaused}
			aria-label="Stop"
		>
			<span class="stop-icon"></span>
			Stop
		</button>

		<button class="control-btn clear" onclick={handleClear} disabled={!hasRecording || isRecording}>
			Clear
		</button>

		<div class="divider"></div>

		<button class="control-btn save" onclick={handleSave} disabled={!hasRecording || isRecording}>
			Save
		</button>

		<button class="control-btn load" onclick={handleLoad} disabled={isRecording || isPlaying}>
			Load
		</button>
	</div>

	{#if hasRecording}
		<div class="progress-container">
			<span class="time">{formatTime(playbackPosition)}</span>
			<input
				type="range"
				class="progress-bar"
				min="0"
				max={songDuration}
				value={playbackPosition}
				oninput={handleSeek}
				disabled={isRecording}
			/>
			<span class="time">{formatTime(songDuration)}</span>
		</div>
	{/if}

	<div class="status">
		{#if isRecording}
			<span class="recording-indicator"></span>
			<span>Recording...</span>
		{:else if isPlaying}
			<span class="playing-indicator"></span>
			<span>Playing</span>
		{:else if isPaused}
			<span>Paused</span>
		{:else if hasRecording}
			<span>{eventCount} notes recorded</span>
		{:else}
			<span>Ready to record</span>
		{/if}
	</div>
</div>

<style>
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		background: rgba(255, 255, 255, 0.1);
		padding: 0.75rem 1.25rem;
		border-radius: 12px;
		min-width: 400px;
	}

	.transport {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.control-btn {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.6rem 1.2rem;
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
	}

	.control-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.control-btn.record {
		background: #444;
		color: white;
	}

	.control-btn.record:hover:not(:disabled) {
		background: #555;
	}

	.control-btn.record.recording {
		background: #e53935;
		animation: pulse 1s ease-in-out infinite;
	}

	.control-btn.record.recording:hover {
		background: #c62828;
	}

	.record-icon {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: #e53935;
	}

	.control-btn.record.recording .record-icon {
		background: white;
		border-radius: 2px;
		width: 10px;
		height: 10px;
	}

	.control-btn.play {
		background: #43a047;
		color: white;
	}

	.control-btn.play:hover:not(:disabled) {
		background: #388e3c;
	}

	.play-icon {
		width: 0;
		height: 0;
		border-left: 10px solid white;
		border-top: 6px solid transparent;
		border-bottom: 6px solid transparent;
	}

	.play-icon.paused {
		border: none;
		width: 10px;
		height: 12px;
		background: linear-gradient(to right, white 35%, transparent 35%, transparent 65%, white 65%);
	}

	.control-btn.stop {
		background: #333;
		color: #ccc;
	}

	.control-btn.stop:hover:not(:disabled) {
		background: #444;
		color: white;
	}

	.stop-icon {
		width: 10px;
		height: 10px;
		background: currentColor;
		border-radius: 2px;
	}

	.control-btn.clear {
		background: #333;
		color: #ccc;
	}

	.control-btn.clear:hover:not(:disabled) {
		background: #444;
		color: white;
	}

	.divider {
		width: 1px;
		height: 24px;
		background: rgba(255, 255, 255, 0.2);
		margin: 0 0.25rem;
	}

	.control-btn.save {
		background: #1976d2;
		color: white;
	}

	.control-btn.save:hover:not(:disabled) {
		background: #1565c0;
	}

	.control-btn.load {
		background: #333;
		color: #ccc;
	}

	.control-btn.load:hover:not(:disabled) {
		background: #444;
		color: white;
	}

	.progress-container {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
	}

	.time {
		font-size: 0.85rem;
		font-family: monospace;
		color: rgba(255, 255, 255, 0.8);
		min-width: 70px;
	}

	.time:first-child {
		text-align: right;
	}

	.progress-bar {
		flex: 1;
		height: 6px;
		-webkit-appearance: none;
		appearance: none;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 3px;
		cursor: pointer;
	}

	.progress-bar::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #43a047;
		cursor: pointer;
		transition: transform 0.1s;
	}

	.progress-bar::-webkit-slider-thumb:hover {
		transform: scale(1.2);
	}

	.progress-bar:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.progress-bar:disabled::-webkit-slider-thumb {
		cursor: not-allowed;
	}

	.status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
		color: rgba(255, 255, 255, 0.7);
	}

	.recording-indicator {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #e53935;
		animation: blink 0.8s ease-in-out infinite;
	}

	.playing-indicator {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #43a047;
		animation: blink 0.8s ease-in-out infinite;
	}

	@keyframes pulse {
		0%,
		100% {
			box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.4);
		}
		50% {
			box-shadow: 0 0 0 8px rgba(229, 57, 53, 0);
		}
	}

	@keyframes blink {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.3;
		}
	}
</style>
