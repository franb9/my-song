export interface NoteEvent {
  id: string;
  instrumentId: string;
  note: string; // "C4", "F#3"
  type: 'attack' | 'release';
  time: number; // ms from start
  velocity?: number;
}

export interface Track {
  id: string;
  instrumentId: string;
  instrumentType: 'piano' | 'drums' | 'synth';
  events: NoteEvent[];
  muted: boolean;
  volume: number;
}

export interface Song {
  id: string;
  name: string;
  tempo: number;
  duration: number;
  tracks: Track[];
}
