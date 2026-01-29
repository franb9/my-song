export interface InstrumentEngine {
  triggerAttack(note: string, velocity?: number): void;
  triggerRelease(note: string): void;
  dispose(): void;
}
