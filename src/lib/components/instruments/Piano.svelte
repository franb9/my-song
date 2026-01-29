<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import PianoKey from './PianoKey.svelte';
	import { audioEngine } from '$lib/audio/AudioEngine.svelte';
	import {
		KEY_TO_NOTE,
		OCTAVE_DOWN_KEY,
		OCTAVE_UP_KEY,
		MIN_OCTAVE,
		MAX_OCTAVE,
		DEFAULT_OCTAVE,
		PIANO_KEYS,
		getFullNoteName,
		getKeyboardShortcut
	} from '$lib/utils/keyboard-mappings';

	let isLoaded = $state(false);
	let octave = $state(DEFAULT_OCTAVE);
	let pressedNotes = $state<Set<string>>(new Set());
	let activeKeys = $state<Set<string>>(new Set());

	// Generate two octaves of keys
	const keys = $derived(() => {
		const result: Array<{ note: string; fullNote: string; isBlack: boolean; shortcut: string | null }> = [];

		for (let oct = octave; oct <= octave + 1; oct++) {
			for (const key of PIANO_KEYS) {
				const fullNote = key.note + oct;
				const octaveOffset = oct - octave;
				const baseNote = octaveOffset === 0 ? key.note : key.note + '+1';
				result.push({
					note: key.note,
					fullNote,
					isBlack: key.isBlack,
					shortcut: getKeyboardShortcut(baseNote)
				});
			}
		}

		return result;
	});

	function handleAttack(note: string) {
		if (!isLoaded) return;
		audioEngine.triggerAttack(note);
		pressedNotes = new Set([...pressedNotes, note]);
	}

	function handleRelease(note: string) {
		if (!isLoaded) return;
		audioEngine.triggerRelease(note);
		const newSet = new Set(pressedNotes);
		newSet.delete(note);
		pressedNotes = newSet;
	}

	function handleKeyDown(e: KeyboardEvent) {
		// Ignore if typing in an input or if key is already held
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
		if (e.repeat) return;

		const key = e.key.toLowerCase();

		// Handle octave shifting
		if (key === OCTAVE_DOWN_KEY && octave > MIN_OCTAVE) {
			octave--;
			return;
		}
		if (key === OCTAVE_UP_KEY && octave < MAX_OCTAVE) {
			octave++;
			return;
		}

		// Handle note keys
		const baseNote = KEY_TO_NOTE[key];
		if (baseNote && !activeKeys.has(key)) {
			const fullNote = getFullNoteName(baseNote, octave);
			activeKeys = new Set([...activeKeys, key]);
			handleAttack(fullNote);
		}
	}

	function handleKeyUp(e: KeyboardEvent) {
		const key = e.key.toLowerCase();
		const baseNote = KEY_TO_NOTE[key];

		if (baseNote && activeKeys.has(key)) {
			const fullNote = getFullNoteName(baseNote, octave);
			const newSet = new Set(activeKeys);
			newSet.delete(key);
			activeKeys = newSet;
			handleRelease(fullNote);
		}
	}

	onMount(() => {
		audioEngine.init(() => {
			isLoaded = true;
		});

		window.addEventListener('keydown', handleKeyDown);
		window.addEventListener('keyup', handleKeyUp);
	});

	onDestroy(() => {
		audioEngine.dispose();
		window.removeEventListener('keydown', handleKeyDown);
		window.removeEventListener('keyup', handleKeyUp);
	});
</script>

<div class="piano-container">
	<div class="octave-indicator">
		<button
			class="octave-btn"
			onclick={() => octave > MIN_OCTAVE && octave--}
			disabled={octave <= MIN_OCTAVE}
			aria-label="Octave down"
		>
			<span class="arrow">&#9664;</span>
			<span class="key-hint">Z</span>
		</button>
		<span class="octave-display">Octave: {octave}</span>
		<button
			class="octave-btn"
			onclick={() => octave < MAX_OCTAVE && octave++}
			disabled={octave >= MAX_OCTAVE}
			aria-label="Octave up"
		>
			<span class="arrow">&#9654;</span>
			<span class="key-hint">X</span>
		</button>
	</div>

	{#if !isLoaded}
		<div class="loading">
			<p>Loading piano samples...</p>
		</div>
	{/if}

	<div class="piano" class:loading={!isLoaded}>
		{#each keys() as key (key.fullNote)}
			<PianoKey
				note={key.fullNote}
				isBlack={key.isBlack}
				isPressed={pressedNotes.has(key.fullNote)}
				shortcut={key.shortcut}
				onAttack={handleAttack}
				onRelease={handleRelease}
			/>
		{/each}
	</div>

	<p class="hint">Use keyboard keys A-L for white keys, W-P for black keys</p>
</div>

<style>
	.piano-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
	}

	.octave-indicator {
		display: flex;
		align-items: center;
		gap: 1rem;
		background: rgba(255, 255, 255, 0.1);
		padding: 0.5rem 1rem;
		border-radius: 8px;
	}

	.octave-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		background: rgba(255, 255, 255, 0.1);
		border: 1px solid rgba(255, 255, 255, 0.2);
		color: white;
		padding: 0.5rem 1rem;
		border-radius: 6px;
		cursor: pointer;
		transition: background 0.2s;
	}

	.octave-btn:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.2);
	}

	.octave-btn:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.arrow {
		font-size: 0.9rem;
	}

	.key-hint {
		font-size: 0.7rem;
		opacity: 0.6;
	}

	.octave-display {
		font-size: 1rem;
		min-width: 100px;
		text-align: center;
	}

	.piano {
		display: flex;
		justify-content: center;
		padding: 1rem 1rem 0;
		background: linear-gradient(to bottom, #2a2a2a, #1a1a1a);
		border-radius: 0 0 12px 12px;
		box-shadow:
			0 20px 40px rgba(0, 0, 0, 0.4),
			inset 0 1px 0 rgba(255, 255, 255, 0.1);
		transition: opacity 0.3s;
	}

	.piano.loading {
		opacity: 0.5;
		pointer-events: none;
	}

	.loading {
		position: absolute;
		color: white;
		font-size: 1rem;
		opacity: 0.8;
	}

	.hint {
		font-size: 0.9rem;
		opacity: 0.6;
		margin: 0;
	}
</style>
