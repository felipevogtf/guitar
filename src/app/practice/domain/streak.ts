import { dayKey } from './practice-key';

/**
 * Días seguidos practicando, contando hacia atrás desde hoy. Si hoy aún no hay práctica, la racha
 * sigue viva desde ayer; con un día en blanco se corta.
 */
export function streak(days: readonly string[], today: Date): number {
  const practiced = new Set(days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!practiced.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let count = 0;
  while (practiced.has(dayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
