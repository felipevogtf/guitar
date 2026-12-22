const MIN_WIDTH = 360;
const MAX_WIDTH = 900;
const MIN_SCALE = 0.7;
const MAX_SCALE = 1.1;

/** Escala de la tablatura según el ancho disponible: 1.1 desde 900 px, bajando lineal hasta 0.7 en 360 px. */
export function scoreScale(width: number): number {
  const t = Math.min(1, Math.max(0, (width - MIN_WIDTH) / (MAX_WIDTH - MIN_WIDTH)));
  return Math.round((MIN_SCALE + t * (MAX_SCALE - MIN_SCALE)) * 100) / 100;
}
