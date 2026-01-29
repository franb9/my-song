// Computer keyboard to note mappings
// White keys: A-L, ; for the natural notes
// Black keys: W, E, T, Y, U, O, P for sharps/flats

export const KEY_TO_NOTE: Record<string, string> = {
  // White keys (bottom row) - octave offset applied dynamically
  'a': 'C',
  's': 'D',
  'd': 'E',
  'f': 'F',
  'g': 'G',
  'h': 'A',
  'j': 'B',
  'k': 'C+1', // Next octave
  'l': 'D+1',
  ';': 'E+1',

  // Black keys (top row)
  'w': 'C#',
  'e': 'D#',
  't': 'F#',
  'y': 'G#',
  'u': 'A#',
  'o': 'C#+1',
  'p': 'D#+1',
};

// Keys for octave shifting
export const OCTAVE_DOWN_KEY = 'z';
export const OCTAVE_UP_KEY = 'x';

// Default octave range
export const MIN_OCTAVE = 1;
export const MAX_OCTAVE = 6;
export const DEFAULT_OCTAVE = 3;

// Convert a base note with octave offset to full note name
export function getFullNoteName(baseNote: string, octave: number): string {
  if (baseNote.includes('+1')) {
    // Note is in next octave
    return baseNote.replace('+1', '') + (octave + 1);
  }
  return baseNote + octave;
}

// All notes in piano order (for visual layout)
export const PIANO_KEYS = [
  { note: 'C', isBlack: false },
  { note: 'C#', isBlack: true },
  { note: 'D', isBlack: false },
  { note: 'D#', isBlack: true },
  { note: 'E', isBlack: false },
  { note: 'F', isBlack: false },
  { note: 'F#', isBlack: true },
  { note: 'G', isBlack: false },
  { note: 'G#', isBlack: true },
  { note: 'A', isBlack: false },
  { note: 'A#', isBlack: true },
  { note: 'B', isBlack: false },
];

// Get the keyboard shortcut for a note (for display)
export function getKeyboardShortcut(note: string): string | null {
  for (const [key, value] of Object.entries(KEY_TO_NOTE)) {
    if (value === note || value === note + '+1') {
      return key.toUpperCase();
    }
  }
  return null;
}
