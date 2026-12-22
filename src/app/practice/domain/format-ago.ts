const DAY_MS = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** "hoy", "ayer" o "hace N días", por día del calendario local (no por horas transcurridas). */
export function formatAgo(timestamp: number, now: Date): string {
  // `round` absorbe la hora de más o de menos de los cambios de horario.
  const days = Math.round(
    (startOfDay(now).getTime() - startOfDay(new Date(timestamp)).getTime()) / DAY_MS,
  );
  if (days <= 0) return 'hoy';
  return days === 1 ? 'ayer' : `hace ${days} días`;
}

/** "<1 min", "12 min" o "1 h 05 min". */
export function formatMinutes(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return '<1 min';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}
