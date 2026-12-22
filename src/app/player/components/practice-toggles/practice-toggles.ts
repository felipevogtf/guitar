import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { ToggleButton } from '@shared/ui/toggle-button/toggle-button';
import { PlayerStore } from '../../data-access/player.store';

/** Las tres ayudas de práctica, solo con icono: repetir (loop), metrónomo y cuenta previa. */
@Component({
  selector: 'app-practice-toggles',
  imports: [Icon, ToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', 'aria-label': 'Ayudas de práctica' },
  template: `
    <button
      app-toggle-button
      aria-label="Loop"
      title="Repetir (L)"
      [pressed]="player.loop()"
      (pressedChange)="player.loop.set($event)"
    >
      <app-icon name="repeat" size="1.05rem" />
    </button>
    <button
      app-toggle-button
      aria-label="Metrónomo"
      title="Metrónomo"
      [pressed]="player.metronome()"
      (pressedChange)="player.metronome.set($event)"
    >
      <app-icon name="metronome" size="1.05rem" />
    </button>
    <button
      app-toggle-button
      aria-label="Cuenta previa"
      title="Cuenta previa"
      [pressed]="player.countIn()"
      (pressedChange)="player.countIn.set($event)"
    >
      <app-icon name="timer" size="1.05rem" />
    </button>
  `,
  styles: `
    :host {
      display: flex;
      gap: var(--space-2);
      // Botones redondos, solo con el icono.
      --toggle-padding-x: 0;
      --toggle-min-width: 34px;
      --toggle-min-height: 34px;
    }
  `,
})
export class PracticeToggles {
  protected readonly player = inject(PlayerStore);
}
