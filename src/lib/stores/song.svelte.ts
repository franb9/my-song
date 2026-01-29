import type { Song, Track, NoteEvent } from '$lib/types/song';

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function createSongStore() {
  let song = $state<Song>({
    id: generateId(),
    name: 'Untitled Song',
    tempo: 120,
    duration: 0,
    tracks: []
  });

  return {
    get song() {
      return song;
    },

    get tracks() {
      return song.tracks;
    },

    setSong(newSong: Song) {
      song = newSong;
    },

    setName(name: string) {
      song.name = name;
    },

    setTempo(tempo: number) {
      song.tempo = tempo;
    },

    setDuration(duration: number) {
      song.duration = duration;
    },

    addTrack(instrumentType: 'piano' | 'drums' | 'synth'): Track {
      const track: Track = {
        id: generateId(),
        instrumentId: generateId(),
        instrumentType,
        events: [],
        muted: false,
        volume: 1
      };
      song.tracks = [...song.tracks, track];
      return track;
    },

    getTrack(trackId: string): Track | undefined {
      return song.tracks.find((t) => t.id === trackId);
    },

    getTrackByInstrument(instrumentType: 'piano' | 'drums' | 'synth'): Track | undefined {
      return song.tracks.find((t) => t.instrumentType === instrumentType);
    },

    addEventToTrack(trackId: string, event: NoteEvent) {
      const trackIndex = song.tracks.findIndex((t) => t.id === trackId);
      if (trackIndex !== -1) {
        song.tracks[trackIndex].events = [...song.tracks[trackIndex].events, event];

        // Update song duration if this event extends it
        if (event.time > song.duration) {
          song.duration = event.time;
        }
      }
    },

    setTrackEvents(trackId: string, events: NoteEvent[]) {
      const trackIndex = song.tracks.findIndex((t) => t.id === trackId);
      if (trackIndex !== -1) {
        song.tracks[trackIndex].events = events;

        // Recalculate duration
        const maxTime = Math.max(0, ...events.map((e) => e.time));
        song.duration = maxTime;
      }
    },

    clearTrack(trackId: string) {
      const trackIndex = song.tracks.findIndex((t) => t.id === trackId);
      if (trackIndex !== -1) {
        song.tracks[trackIndex].events = [];
      }
    },

    removeTrack(trackId: string) {
      song.tracks = song.tracks.filter((t) => t.id !== trackId);
    },

    clearAllTracks() {
      for (const track of song.tracks) {
        track.events = [];
      }
      song.duration = 0;
    },

    reset() {
      song = {
        id: generateId(),
        name: 'Untitled Song',
        tempo: 120,
        duration: 0,
        tracks: []
      };
    }
  };
}

export const songStore = createSongStore();
