import type { Song } from '$lib/types/song';

const FILE_EXTENSION = '.song.json';
const FILE_TYPE = 'application/json';

/**
 * Save a song to a JSON file
 */
export function saveSongToFile(song: Song): void {
  const json = JSON.stringify(song, null, 2);
  const blob = new Blob([json], { type: FILE_TYPE });
  const filename = sanitizeFilename(song.name) + FILE_EXTENSION;

  // Create download link and trigger it
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Load a song from a JSON file
 * Returns a promise that resolves with the loaded song or null if cancelled
 */
export function loadSongFromFile(): Promise<Song | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = FILE_EXTENSION + ',' + FILE_TYPE;

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      try {
        const text = await file.text();
        const song = JSON.parse(text) as Song;

        // Validate the loaded song has required fields
        if (!isValidSong(song)) {
          throw new Error('Invalid song file format');
        }

        resolve(song);
      } catch (error) {
        console.error('Failed to load song:', error);
        alert('Failed to load song file. Please ensure it is a valid .song.json file.');
        resolve(null);
      }
    };

    input.oncancel = () => {
      resolve(null);
    };

    input.click();
  });
}

/**
 * Validate that an object has the required Song structure
 */
function isValidSong(obj: unknown): obj is Song {
  if (typeof obj !== 'object' || obj === null) return false;

  const song = obj as Record<string, unknown>;

  return (
    typeof song.id === 'string' &&
    typeof song.name === 'string' &&
    typeof song.tempo === 'number' &&
    typeof song.duration === 'number' &&
    Array.isArray(song.tracks)
  );
}

/**
 * Sanitize a filename by removing/replacing invalid characters
 */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 50) || 'untitled-song';
}
