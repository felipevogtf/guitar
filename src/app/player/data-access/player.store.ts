import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { readJson, writeJson } from '@core/storage/local-storage';
import { PracticeStore } from '@practice/index';
import type { TabRef } from '@shared/util/tab-ref';
import { SPEED_STEP, clampPercent, clampSpeed, effectiveBpm } from '../domain/speed';
import { DEFAULT_PREFS, MAX_TRACK_VOLUME, PlayerPrefs, TrackState } from '../models/player';
import { AlphaTabService } from './alphatab.service';

const PREFS_KEY = 'guitar.player-prefs';

/**
 * Estado y reglas del reproductor: velocidad, loop, metrónomo, volumen y pistas.
 * Delega el audio y la tablatura en `AlphaTabService`.
 */
@Injectable()
export class PlayerStore {
  private readonly engine = inject(AlphaTabService);
  private readonly practice = inject(PracticeStore);

  /** La tab abierta, para registrar la práctica. */
  private readonly ref = signal<TabRef | undefined>(undefined);
  /** `performance.now()` al empezar a sonar; `null` si está en pausa. */
  private playingSince: number | null = null;
  private maxSpeedPlayed = 0;

  readonly title = signal('');

  // --- Controles ---
  /** Velocidad en % (100 = la original). */
  readonly speed = signal(100);
  readonly loop = signal(false);
  readonly volume = signal(DEFAULT_PREFS.volume);
  /** Silencio general (tecla M o el icono de volumen); el volumen se conserva. */
  readonly muted = signal(false);
  readonly metronome = signal(DEFAULT_PREFS.metronome);
  readonly countIn = signal(DEFAULT_PREFS.countIn);
  readonly trackStates = signal<Record<number, TrackState>>({});
  /** Pista que se ve en la tablatura (una a la vez). */
  readonly selectedTrack = signal(0);

  // --- Derivados del motor ---
  readonly status = this.engine.status;
  readonly error = this.engine.error;
  readonly ready = this.engine.ready;
  readonly playing = this.engine.playing;
  readonly tracks = this.engine.tracks;
  readonly currentTime = this.engine.currentTime;
  readonly endTime = this.engine.endTime;

  readonly progress = computed(() =>
    this.endTime() > 0 ? Math.min(1, this.currentTime() / this.endTime()) : 0,
  );
  readonly bpm = computed(() => effectiveBpm(this.engine.tempo(), this.speed()));
  readonly baseBpm = this.engine.tempo;
  /** Velocidad redondeada, para mostrarla y marcar los atajos. */
  readonly speedPercent = computed(() => Math.round(this.speed()));
  /**
   * Velocidad de la última práctica de esta tab si fue menor a 100 %: se ofrece retomarla. No se usa
   * la máxima porque la tab abre a 100 % y un play breve antes de bajarla la dejaría en 100.
   */
  readonly suggestedSpeed = computed(() => {
    const ref = this.ref();
    const last = ref ? this.practice.get(ref)?.lastSpeed : undefined;
    return last !== undefined && last > 0 && last < 100 ? last : null;
  });

  constructor() {
    const prefs = { ...DEFAULT_PREFS, ...readJson<Partial<PlayerPrefs>>(PREFS_KEY, {}) };
    this.volume.set(prefs.volume);
    this.metronome.set(prefs.metronome);
    this.countIn.set(prefs.countIn);

    // Con el audio listo, el motor refleja los controles.
    effect(() => {
      if (!this.engine.ready()) return;
      this.engine.setSpeed(this.speed());
      this.engine.setVolume(this.muted() ? 0 : this.volume());
      this.engine.setMetronome(this.metronome());
      this.engine.setCountIn(this.countIn());
      this.engine.setLooping(this.loop());
    });

    // Una tab nueva: las pistas vuelven a su estado inicial (se ve la primera).
    effect(() => {
      const tracks = this.tracks();
      untracked(() => {
        this.trackStates.set(
          Object.fromEntries(tracks.map((track) => [track.index, { muted: false, volume: 100 }])),
        );
        this.selectedTrack.set(tracks[0]?.index ?? 0);
      });
    });

    // Tiempo real tocando: se registra al pausar, al cambiar de tab o al salir.
    effect(() => {
      const playing = this.playing();
      untracked(() => {
        if (!playing) return this.flushPractice();
        this.playingSince ??= performance.now();
        this.maxSpeedPlayed = this.speed();
      });
    });
    effect(() => {
      const speed = this.speed();
      if (this.playingSince !== null) this.maxSpeedPlayed = Math.max(this.maxSpeedPlayed, speed);
    });
    inject(DestroyRef).onDestroy(() => this.flushPractice());

    effect(() => {
      writeJson(PREFS_KEY, {
        volume: this.volume(),
        metronome: this.metronome(),
        countIn: this.countIn(),
      } satisfies PlayerPrefs);
    });
  }

  /** Carga una tab y deja los controles en su estado inicial (velocidad 100 %, sin loop). */
  open(title: string, data: ArrayBuffer, ref: TabRef): void {
    // Lo tocado de la tab anterior se guarda antes de cambiar la referencia y la velocidad.
    this.flushPractice();
    this.ref.set(ref);
    this.title.set(title);
    this.speed.set(100);
    this.loop.set(false);
    this.engine.load(data);
  }

  private flushPractice(): void {
    const ref = this.ref();
    if (this.playingSince === null || !ref) return;
    const elapsed = performance.now() - this.playingSince;
    this.playingSince = null;
    this.practice.record(ref, elapsed, Math.max(this.maxSpeedPlayed, this.speed()), this.speed());
  }

  // --- Transporte ---
  playPause(): void {
    this.engine.playPause();
  }

  restart(): void {
    this.engine.seek(0);
  }

  seekTo(ratio: number): void {
    this.engine.seek(Math.min(1, Math.max(0, ratio)) * this.endTime());
  }

  // --- Velocidad ---
  setSpeed(percent: number): void {
    this.speed.set(clampSpeed(percent));
  }

  /** Sube o baja la velocidad de 5 en 5 %. */
  nudgeSpeed(direction: 1 | -1): void {
    this.setSpeed(this.speed() + direction * SPEED_STEP);
  }

  /** Sube o baja el tempo de 1 en 1 bpm (la velocidad se ajusta a ese tempo). */
  nudgeBpm(direction: 1 | -1): void {
    const base = this.baseBpm();
    if (base <= 0) return;
    this.speed.set(clampPercent(((this.bpm() + direction) / base) * 100));
  }

  // --- Volumen ---
  setVolume(percent: number): void {
    this.volume.set(Math.min(100, Math.max(0, Math.round(percent))));
    this.muted.set(false);
  }

  nudgeVolume(delta: number): void {
    this.setVolume(this.volume() + delta);
  }

  toggleMute(): void {
    this.muted.update((muted) => !muted);
  }

  // --- Pistas ---
  /** Muestra solo esta pista en la tablatura. */
  selectTrack(index: number): void {
    if (index === this.selectedTrack() || !this.trackStates()[index]) return;
    this.selectedTrack.set(index);
    this.engine.showTracks([index]);
  }

  toggleTrackMuted(index: number): void {
    const state = this.trackStates()[index];
    if (!state) return;

    const next = { ...state, muted: !state.muted };
    this.trackStates.set({ ...this.trackStates(), [index]: next });
    this.engine.setTrackMuted(index, next.muted);
  }

  setTrackVolume(index: number, percent: number): void {
    const state = this.trackStates()[index];
    if (!state) return;

    const volume = Math.min(MAX_TRACK_VOLUME, Math.max(0, Math.round(percent)));
    this.trackStates.set({ ...this.trackStates(), [index]: { ...state, volume } });
    this.engine.setTrackVolume(index, volume);
  }
}
