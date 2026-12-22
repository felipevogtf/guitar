import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ListRow } from '@shared/ui/list-row/list-row';
import { playerLink } from '@shared/util/tab-ref';
import { TabEntry } from '../../models/tab-entry';

/** Fila de una tab del catálogo: abre el reproductor. */
@Component({
  selector: 'app-tab-list-item',
  imports: [ListRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-list-row [heading]="entry().title" [subtitle]="subtitle()" [link]="link()" />`,
})
export class TabListItem {
  readonly entry = input.required<TabEntry>();

  protected readonly subtitle = computed(() => {
    const bpm = this.entry().bpm;
    return bpm ? `${bpm} bpm` : null;
  });

  protected readonly link = computed(() => playerLink({ source: 'catalog', id: this.entry().id }));
}
