import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { PracticeStore } from '@practice/index';
import { Icon } from '@shared/ui/icon/icon';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { ListRow } from '@shared/ui/list-row/list-row';
import { TabRef, playerLink } from '@shared/util/tab-ref';
import { LocalTabMeta } from '../../models/local-tab';

/** Fila de una tab subida: abre el reproductor, permite marcarla favorita y eliminarla. */
@Component({
  selector: 'app-local-tab-item',
  imports: [Icon, IconButton, ListRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-list-row [heading]="tab().name" [subtitle]="subtitle()" [link]="link()">
      <button
        trailing
        app-icon-button
        type="button"
        [label]="favorite() ? 'Quitar de favoritos' : 'Marcar como favorito'"
        [attr.aria-pressed]="favorite()"
        [style.color]="favorite() ? 'var(--warning)' : null"
        (click)="practice.toggleFavorite(ref())"
      >
        <app-icon name="star" [filled]="favorite()" />
      </button>
      <button
        trailing
        app-icon-button
        type="button"
        tone="danger"
        [label]="'Eliminar ' + tab().name"
        (click)="removed.emit()"
      >
        <app-icon name="trash" />
      </button>
    </app-list-row>
  `,
})
export class LocalTabItem {
  protected readonly practice = inject(PracticeStore);

  readonly tab = input.required<LocalTabMeta>();
  readonly removed = output<void>();

  protected readonly ref = computed<TabRef>(() => ({ source: 'local', id: this.tab().id }));
  protected readonly favorite = computed(() => this.practice.isFavorite(this.ref()));
  protected readonly link = computed(() => playerLink(this.ref()));
  protected readonly subtitle = computed(() =>
    [this.size(), this.practice.summary(this.ref())].filter(Boolean).join(' · '),
  );
  private readonly size = computed(() => {
    const kb = this.tab().size / 1024;
    return kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`;
  });
}
