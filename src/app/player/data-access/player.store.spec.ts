import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PracticeStore } from '@practice/index';
import { AlphaTabService } from './alphatab.service';
import { PlayerStore } from './player.store';

const ref = { source: 'catalog', id: 'legato-1' } as const;

/** Motor falso: expone los mismos signals y registra los comandos, sin alphaTab ni audio. */
function createFakeEngine() {
  return {
    status: signal('ready'),
    error: signal<string | null>(null),
    ready: signal(true),
    playing: signal(false),
    currentTime: signal(0),
    endTime: signal(60_000),
    tracks: signal([
      { index: 0, name: 'Guitarra' },
      { index: 1, name: 'Bajo' },
    ]),
    tempo: signal(120),
    load: vi.fn(),
    playPause: vi.fn(),
    seek: vi.fn(),
    setSpeed: vi.fn(),
    setVolume: vi.fn(),
    setMetronome: vi.fn(),
    setCountIn: vi.fn(),
    setLooping: vi.fn(),
    showTracks: vi.fn(),
    setTrackMuted: vi.fn(),
    setTrackVolume: vi.fn(),
  };
}

describe('PlayerStore', () => {
  let engine: ReturnType<typeof createFakeEngine>;
  let store: PlayerStore;
  let practice: PracticeStore;

  beforeEach(() => {
    localStorage.clear();
    engine = createFakeEngine();
    TestBed.configureTestingModule({
      providers: [PlayerStore, { provide: AlphaTabService, useValue: engine }],
    });
    store = TestBed.inject(PlayerStore);
    practice = TestBed.inject(PracticeStore);
    TestBed.tick();
  });

  it('abre una tab con velocidad 100 % y sin loop', () => {
    store.setSpeed(60);
    store.loop.set(true);
    store.open('Ejercicio', new ArrayBuffer(8), ref);

    expect(store.title()).toBe('Ejercicio');
    expect(store.speed()).toBe(100);
    expect(store.loop()).toBe(false);
    expect(engine.load).toHaveBeenCalledOnce();
  });

  it('aplica la velocidad, el volumen y el loop al motor cuando está listo', () => {
    store.setSpeed(75);
    store.volume.set(40);
    store.loop.set(true);
    TestBed.tick();

    expect(engine.setSpeed).toHaveBeenLastCalledWith(75);
    expect(engine.setVolume).toHaveBeenLastCalledWith(40);
    expect(engine.setLooping).toHaveBeenLastCalledWith(true);
  });

  it('nudgeSpeed sube y baja de 5 en 5 sin salirse de los límites', () => {
    store.setSpeed(30);
    store.nudgeSpeed(-1);
    store.nudgeSpeed(-1);
    expect(store.speed()).toBe(25);

    store.setSpeed(150);
    store.nudgeSpeed(1);
    expect(store.speed()).toBe(150);
  });

  it('nudgeBpm cambia el tempo de 1 en 1 bpm', () => {
    // tempo base 120: 100 % = 120 bpm
    store.nudgeBpm(1);
    expect(store.bpm()).toBe(121);
    store.nudgeBpm(1);
    store.nudgeBpm(1);
    expect(store.bpm()).toBe(123);
    store.nudgeBpm(-1);
    expect(store.bpm()).toBe(122);
    expect(store.speedPercent()).toBe(102);
  });

  it('nudgeBpm no pasa de los límites de velocidad', () => {
    store.setSpeed(150);
    store.nudgeBpm(1);
    expect(store.speed()).toBe(150);
    store.setSpeed(25);
    store.nudgeBpm(-1);
    expect(store.speed()).toBe(25);
  });

  it('silenciar manda volumen 0 al motor sin perder el volumen', () => {
    store.setVolume(70);
    TestBed.tick();
    expect(engine.setVolume).toHaveBeenLastCalledWith(70);

    store.toggleMute();
    TestBed.tick();
    expect(engine.setVolume).toHaveBeenLastCalledWith(0);
    expect(store.volume()).toBe(70);

    store.toggleMute();
    TestBed.tick();
    expect(engine.setVolume).toHaveBeenLastCalledWith(70);
  });

  it('subir o bajar el volumen lo acota y quita el silencio', () => {
    store.toggleMute();
    store.nudgeVolume(5);
    expect(store.muted()).toBe(false);

    store.setVolume(98);
    store.nudgeVolume(5);
    expect(store.volume()).toBe(100);
    store.setVolume(2);
    store.nudgeVolume(-5);
    expect(store.volume()).toBe(0);
  });

  it('calcula el tempo efectivo', () => {
    store.setSpeed(50);
    expect(store.bpm()).toBe(60);
  });

  it('recuerda el volumen, el metrónomo y la cuenta previa', () => {
    store.volume.set(30);
    store.metronome.set(true);
    TestBed.tick();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [PlayerStore, { provide: AlphaTabService, useValue: createFakeEngine() }],
    });
    const next = TestBed.inject(PlayerStore);
    expect(next.volume()).toBe(30);
    expect(next.metronome()).toBe(true);
    expect(next.countIn()).toBe(false);
  });

  it('al elegir una pista se muestra solo esa, y repetirla no hace nada', () => {
    expect(store.selectedTrack()).toBe(0);

    store.selectTrack(0);
    expect(engine.showTracks).not.toHaveBeenCalled();

    store.selectTrack(1);
    expect(store.selectedTrack()).toBe(1);
    expect(engine.showTracks).toHaveBeenLastCalledWith([1]);
    expect(engine.showTracks).toHaveBeenCalledOnce();

    store.selectTrack(99);
    expect(store.selectedTrack()).toBe(1);
  });

  it('cambia el volumen de una pista y lo acota entre 0 y 150 %', () => {
    store.setTrackVolume(1, 60);
    expect(store.trackStates()[1].volume).toBe(60);
    expect(engine.setTrackVolume).toHaveBeenLastCalledWith(1, 60);

    store.setTrackVolume(1, 400);
    expect(store.trackStates()[1].volume).toBe(150);
    store.setTrackVolume(1, -5);
    expect(store.trackStates()[1].volume).toBe(0);
  });

  it('silenciar una pista se lo pide al motor', () => {
    store.toggleTrackMuted(1);
    expect(engine.setTrackMuted).toHaveBeenLastCalledWith(1, true);
    store.toggleTrackMuted(1);
    expect(engine.setTrackMuted).toHaveBeenLastCalledWith(1, false);
  });

  describe('práctica', () => {
    let now: number;

    beforeEach(() => {
      now = 1000;
      vi.spyOn(performance, 'now').mockImplementation(() => now);
      store.open('Ejercicio', new ArrayBuffer(8), ref);
    });

    function play(): void {
      engine.playing.set(true);
      TestBed.tick();
    }

    function pause(): void {
      engine.playing.set(false);
      TestBed.tick();
    }

    it('al pausar registra el tiempo tocado y la velocidad', () => {
      store.setSpeed(80);
      play();
      now += 2000;
      pause();

      expect(practice.get(ref)).toMatchObject({ totalMs: 2000, maxSpeed: 80 });
    });

    it('registra la velocidad más alta usada mientras sonaba', () => {
      store.setSpeed(60);
      play();
      now += 2000;
      store.setSpeed(90);
      TestBed.tick();
      now += 2000;
      store.setSpeed(70);
      TestBed.tick();
      now += 2000;
      pause();

      expect(practice.get(ref)).toMatchObject({ totalMs: 6000, maxSpeed: 90 });
    });

    it('no registra nada si suena menos de 1 s', () => {
      play();
      now += 500;
      pause();

      expect(practice.get(ref)).toBeUndefined();
    });

    it('al abrir otra tab mientras suena guarda lo tocado en la anterior', () => {
      store.setSpeed(75);
      play();
      now += 3000;
      store.open('Otro', new ArrayBuffer(8), { source: 'local', id: 'x' });
      engine.playing.set(false);
      TestBed.tick();

      expect(practice.get(ref)).toMatchObject({ totalMs: 3000, maxSpeed: 75 });
      expect(practice.get({ source: 'local', id: 'x' })).toBeUndefined();
    });

    it('al destruir el reproductor guarda lo que estaba sonando', () => {
      play();
      now += 2000;
      TestBed.resetTestingModule();

      expect(practice.get(ref)?.totalMs).toBe(2000);
    });

    it('sugiere la velocidad de la última práctica solo si es menor a 100 %', () => {
      expect(store.suggestedSpeed()).toBeNull();

      practice.record(ref, 5000, 90);
      expect(store.suggestedSpeed()).toBe(90);

      practice.record(ref, 5000, 100);
      expect(store.suggestedSpeed()).toBeNull();
    });

    it('un play breve a 100 % antes de bajar la velocidad no borra la sugerencia', () => {
      practice.record(ref, 1500, 100);
      practice.record(ref, 60_000, 85);

      expect(practice.get(ref)?.maxSpeed).toBe(100);
      expect(store.suggestedSpeed()).toBe(85);
    });
  });
});
