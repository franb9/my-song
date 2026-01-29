import * as Tone from 'tone';
import { PianoEngine } from './instruments/PianoEngine';
import { NoteRecorder } from './recorder/NoteRecorder';
import { songStore } from '$lib/stores/song.svelte';
import type { InstrumentEngine } from './instruments/types';

export type RecordingState = 'idle' | 'recording';
export type PlaybackState = 'idle' | 'playing' | 'paused';

function createAudioEngine() {
  let piano: PianoEngine | null = $state(null);
  let pianoLoaded = $state(false);
  let recordingState = $state<RecordingState>('idle');
  let playbackState = $state<PlaybackState>('idle');
  let playbackPosition = $state(0); // Current position in ms
  let recorder: NoteRecorder | null = $state(null);
  let currentTrackId: string | null = $state(null);
  let scheduledEvents: number[] = []; // Tone.js event IDs
  let positionInterval: ReturnType<typeof setInterval> | null = null;

  return {
    // Getters
    get piano() {
      return piano;
    },

    get isLoaded() {
      return pianoLoaded;
    },

    get recordingState() {
      return recordingState;
    },

    get isRecording() {
      return recordingState === 'recording';
    },

    get playbackState() {
      return playbackState;
    },

    get isPlaying() {
      return playbackState === 'playing';
    },

    get isPaused() {
      return playbackState === 'paused';
    },

    get playbackPosition() {
      return playbackPosition;
    },

    get currentTrackId() {
      return currentTrackId;
    },

    // Initialize the audio engine
    init(onLoad?: () => void) {
      if (piano) return; // Already initialized

      piano = new PianoEngine(() => {
        pianoLoaded = true;
        onLoad?.();
      });

      // Ensure we have a piano track in the song store
      let pianoTrack = songStore.getTrackByInstrument('piano');
      if (!pianoTrack) {
        pianoTrack = songStore.addTrack('piano');
      }
      currentTrackId = pianoTrack.id;

      // Initialize recorder with the track's instrument ID
      recorder = new NoteRecorder(pianoTrack.instrumentId);
    },

    // Dispose the audio engine
    dispose() {
      piano?.dispose();
      piano = null;
      pianoLoaded = false;
      recorder = null;
    },

    // Play a note
    triggerAttack(note: string, velocity: number = 0.8) {
      if (!piano || !pianoLoaded) return;

      piano.triggerAttack(note, velocity);

      // Record if recording
      if (recordingState === 'recording' && recorder) {
        recorder.recordAttack(note, velocity);
      }
    },

    // Release a note
    triggerRelease(note: string) {
      if (!piano || !pianoLoaded) return;

      piano.triggerRelease(note);

      // Record if recording
      if (recordingState === 'recording' && recorder) {
        recorder.recordRelease(note);
      }
    },

    // Start recording
    startRecording() {
      if (!recorder || !currentTrackId) return;

      // Clear existing events from the current track
      songStore.clearTrack(currentTrackId);

      recorder.start();
      recordingState = 'recording';
    },

    // Stop recording
    stopRecording() {
      if (!recorder || !currentTrackId) return;

      const events = recorder.stop();
      recordingState = 'idle';

      // Store the recorded events
      songStore.setTrackEvents(currentTrackId, events);

      return events;
    },

    // Play the song from current position
    playSong() {
      if (recordingState === 'recording') return;
      if (songStore.song.duration === 0) return;

      // If resuming from pause, just start transport
      if (playbackState === 'paused') {
        Tone.getTransport().start();
        playbackState = 'playing';
        this.startPositionTracking();
        return;
      }

      // Clear any previously scheduled events
      this.clearScheduledEvents();

      const transport = Tone.getTransport();
      transport.cancel();
      transport.seconds = playbackPosition / 1000;

      // Schedule all note events
      for (const track of songStore.tracks) {
        if (track.muted) continue;

        const instrument = this.getInstrument(track.instrumentType);
        if (!instrument) continue;

        for (const event of track.events) {
          // Only schedule events that haven't been played yet
          if (event.time < playbackPosition) continue;

          const timeInSeconds = event.time / 1000;
          const eventId = transport.schedule((time) => {
            if (event.type === 'attack') {
              instrument.triggerAttack(event.note, event.velocity ?? 0.8);
            } else {
              instrument.triggerRelease(event.note);
            }
          }, timeInSeconds);

          scheduledEvents.push(eventId);
        }
      }

      // Schedule end of song
      const endTime = songStore.song.duration / 1000 + 0.5; // Add small buffer
      transport.schedule(() => {
        this.stopSong();
      }, endTime);

      transport.start();
      playbackState = 'playing';
      this.startPositionTracking();
    },

    // Pause playback
    pauseSong() {
      if (playbackState !== 'playing') return;

      Tone.getTransport().pause();
      playbackState = 'paused';
      this.stopPositionTracking();
    },

    // Stop playback and reset position
    stopSong() {
      this.clearScheduledEvents();

      const transport = Tone.getTransport();
      transport.stop();
      transport.cancel();
      transport.seconds = 0;

      playbackState = 'idle';
      playbackPosition = 0;
      this.stopPositionTracking();

      // Release any hanging notes
      if (piano) {
        piano.triggerRelease('all');
      }
    },

    // Seek to position (in ms)
    seekTo(positionMs: number) {
      const wasPlaying = playbackState === 'playing';

      if (wasPlaying) {
        this.stopSong();
      }

      playbackPosition = Math.max(0, Math.min(positionMs, songStore.song.duration));
      Tone.getTransport().seconds = playbackPosition / 1000;

      if (wasPlaying) {
        this.playSong();
      }
    },

    // Clear scheduled Tone.js events
    clearScheduledEvents() {
      const transport = Tone.getTransport();
      for (const eventId of scheduledEvents) {
        transport.clear(eventId);
      }
      scheduledEvents = [];
    },

    // Start tracking playback position
    startPositionTracking() {
      this.stopPositionTracking();
      positionInterval = setInterval(() => {
        if (playbackState === 'playing') {
          playbackPosition = Tone.getTransport().seconds * 1000;
        }
      }, 50); // Update every 50ms
    },

    // Stop tracking playback position
    stopPositionTracking() {
      if (positionInterval) {
        clearInterval(positionInterval);
        positionInterval = null;
      }
    },

    // Get the instrument engine for a specific instrument type
    getInstrument(type: 'piano' | 'drums' | 'synth'): InstrumentEngine | null {
      if (type === 'piano') return piano;
      // Future: add drums and synth
      return null;
    }
  };
}

export const audioEngine = createAudioEngine();
