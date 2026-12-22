export const MIN_SPEED = 25;
export const MAX_SPEED = 150;
export const SPEED_STEP = 5;
export const SPEED_PRESETS = [50, 75, 90, 100] as const;

/** Velocidad en % redondeada al paso de 5 y dentro de los límites del reproductor. */
export function clampSpeed(percent: number): number {
  const stepped = Math.round(percent / SPEED_STEP) * SPEED_STEP;
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, stepped));
}

/** Velocidad en % dentro de los límites, sin redondear (para ajustes de 1 en 1 bpm). */
export function clampPercent(percent: number): number {
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, percent));
}

/** Tempo efectivo en bpm para un tempo base y una velocidad en %. */
export function effectiveBpm(baseBpm: number, speedPercent: number): number {
  return Math.round((baseBpm * speedPercent) / 100);
}
