import type { NoteEvent } from '$lib/types/song';

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export class NoteRecorder {
  private events: NoteEvent[] = [];
  private startTime: number = 0;
  private isRecording: boolean = false;
  private instrumentId: string;

  constructor(instrumentId: string) {
    this.instrumentId = instrumentId;
  }

  start(): void {
    this.events = [];
    this.startTime = performance.now();
    this.isRecording = true;
  }

  stop(): NoteEvent[] {
    this.isRecording = false;
    const recordedEvents = [...this.events];
    return recordedEvents;
  }

  recordAttack(note: string, velocity: number = 0.8): void {
    if (!this.isRecording) return;

    const event: NoteEvent = {
      id: generateId(),
      instrumentId: this.instrumentId,
      note,
      type: 'attack',
      time: performance.now() - this.startTime,
      velocity
    };

    this.events.push(event);
  }

  recordRelease(note: string): void {
    if (!this.isRecording) return;

    const event: NoteEvent = {
      id: generateId(),
      instrumentId: this.instrumentId,
      note,
      type: 'release',
      time: performance.now() - this.startTime
    };

    this.events.push(event);
  }

  get recording(): boolean {
    return this.isRecording;
  }

  get currentEvents(): NoteEvent[] {
    return [...this.events];
  }

  get elapsedTime(): number {
    if (!this.isRecording) return 0;
    return performance.now() - this.startTime;
  }

  setInstrumentId(id: string): void {
    this.instrumentId = id;
  }
}
