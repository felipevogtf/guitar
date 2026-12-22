import { Injectable, computed, effect, signal } from '@angular/core';
import { readJson, writeJson } from '@core/storage/local-storage';
import type { TabRef } from '@shared/util/tab-ref';
import { formatAgo, formatMinutes } from '../domain/format-ago';
import { dayKey, practiceKey } from '../domain/practice-key';
import { streak as consecutiveDays } from '../domain/streak';
import { PracticeData, PracticeRecord } from '../models/practice';

const STORAGE_KEY = 'guitar.practice';
const MAX_DAYS = 400;
/** Menos de esto no cuenta como práctica (un toque accidental al play). */
const MIN_PRACTICE_MS = 1000;

const num = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;

/** Lo guardado puede venir de otra versión o estar dañado: solo se conservan campos válidos. */
function cleanRecord(value: unknown): PracticeRecord | null {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  return {
    lastPlayedAt: num(r['lastPlayedAt']),
    totalMs: num(r['totalMs']),
    maxSpeed: num(r['maxSpeed']),
    lastSpeed: num(r['lastSpeed']),
    favorite: r['favorite'] === true || undefined,
  };
}

function load(): PracticeData {
  const stored = readJson<Partial<PracticeData> | null>(STORAGE_KEY, null);
  const tabs: Record<string, PracticeRecord> = {};
  if (stored?.tabs && typeof stored.tabs === 'object') {
    for (const [key, value] of Object.entries(stored.tabs)) {
      const record = cleanRecord(value);
      if (record) tabs[key] = record;
    }
  }
  return {
    tabs,
    days: Array.isArray(stored?.days) ? stored.days.filter((d) => typeof d === 'string') : [],
  };
}

/** Qué has practicado y cuándo: tiempo, velocidad máxima, favoritos y racha de días. */
@Injectable({ providedIn: 'root' })
export class PracticeStore {
  private readonly data = signal<PracticeData>(load());

  /** Días seguidos practicando. Se calcula al cambiar los datos, no al cambiar el día. */
  readonly streak = computed(() => consecutiveDays(this.data().days, new Date()));
  /** Claves (`catalog:<id>` / `local:<id>`) de las tabs favoritas. */
  readonly favorites = computed(() =>
    Object.entries(this.data().tabs)
      .filter(([, record]) => record.favorite)
      .map(([key]) => key),
  );

  constructor() {
    effect(() => writeJson(STORAGE_KEY, this.data()));
  }

  get(ref: TabRef): PracticeRecord | undefined {
    return this.data().tabs[practiceKey(ref)];
  }

  isFavorite(ref: TabRef): boolean {
    return this.get(ref)?.favorite === true;
  }

  /**
   * Suma una sesión de práctica a la tab. Las de menos de 1 s se ignoran. `speed` es la más alta de
   * la sesión; `lastSpeed`, la del final (por defecto, la misma).
   */
  record(ref: TabRef, ms: number, speed: number, lastSpeed = speed): void {
    if (ms < MIN_PRACTICE_MS) return;
    const now = new Date();
    const today = dayKey(now);
    this.data.update(({ tabs, days }) => {
      const key = practiceKey(ref);
      const prev = tabs[key];
      return {
        tabs: {
          ...tabs,
          [key]: {
            ...prev,
            lastPlayedAt: now.getTime(),
            totalMs: (prev?.totalMs ?? 0) + ms,
            maxSpeed: Math.max(prev?.maxSpeed ?? 0, Math.round(speed)),
            lastSpeed: Math.round(lastSpeed),
          },
        },
        days: days.includes(today) ? days : [...days, today].slice(-MAX_DAYS),
      };
    });
  }

  toggleFavorite(ref: TabRef): void {
    const key = practiceKey(ref);
    this.data.update(({ tabs, days }) => ({
      tabs: { ...tabs, [key]: { ...tabs[key], favorite: !tabs[key]?.favorite } },
      days,
    }));
  }

  /** Borra lo recordado de una tab (al eliminarla). Los días de práctica se conservan. */
  forget(ref: TabRef): void {
    const key = practiceKey(ref);
    if (!(key in this.data().tabs)) return;
    this.data.update(({ tabs, days }) => {
      const rest = { ...tabs };
      delete rest[key];
      return { tabs: rest, days };
    });
  }

  /** Las últimas `n` tabs tocadas, la más reciente primero. */
  recent(n: number): string[] {
    return Object.entries(this.data().tabs)
      .filter(([, record]) => record.lastPlayedAt !== undefined)
      .sort(([, a], [, b]) => b.lastPlayedAt! - a.lastPlayedAt!)
      .slice(0, n)
      .map(([key]) => key);
  }

  /** "hace 2 días · 12 min · máx. 90 %"; vacío si aún no se ha tocado. */
  summary(ref: TabRef): string {
    const record = this.get(ref);
    if (!record) return '';
    return [
      record.lastPlayedAt !== undefined && formatAgo(record.lastPlayedAt, new Date()),
      record.totalMs && formatMinutes(record.totalMs),
      record.maxSpeed && `máx. ${record.maxSpeed} %`,
    ]
      .filter(Boolean)
      .join(' · ');
  }
}
