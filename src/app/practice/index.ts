// API pública del módulo (`@practice/index`).
import { Provider, computed, inject } from '@angular/core';
import { NAV_STATUS } from '@core/navigation/nav-item';
import { PracticeStore } from './data-access/practice.store';

export { PracticeStore } from './data-access/practice.store';
export { practiceKey } from './domain/practice-key';
export type { PracticeRecord } from './models/practice';

/** Muestra la racha de días en el pie del sidebar (nada si es 0). */
export function providePracticeStatus(): Provider {
  return {
    provide: NAV_STATUS,
    useFactory: () => {
      const practice = inject(PracticeStore);
      return computed(() => {
        const days = practice.streak();
        return days > 0 ? `${days} ${days === 1 ? 'día seguido' : 'días seguidos'}` : null;
      });
    },
  };
}
