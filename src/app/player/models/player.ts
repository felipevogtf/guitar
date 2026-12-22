/** Pista de la tab (guitarra, bajo, batería…). */
export interface TrackInfo {
  index: number;
  name: string;
}

/** Estado de una pista en el reproductor. */
export interface TrackState {
  muted: boolean;
  /** Volumen de la pista en % de su volumen original (100 = igual). */
  volume: number;
}

export const MAX_TRACK_VOLUME = 150;

export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Preferencias que se recuerdan entre visitas (`guitar.player-prefs`). */
export interface PlayerPrefs {
  /** Volumen general, 0–100. */
  volume: number;
  metronome: boolean;
  countIn: boolean;
}

export const DEFAULT_PREFS: PlayerPrefs = { volume: 80, metronome: false, countIn: false };
