import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PracticeStore } from '@practice/index';
import { Alert } from '@shared/ui/alert/alert';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { Skeleton } from '@shared/ui/skeleton/skeleton';
import { TextInput } from '@shared/ui/text-input/text-input';
import { CategorySection } from '../../components/category-section/category-section';
import { TabListItem } from '../../components/tab-list-item/tab-list-item';
import { CatalogStore } from '../../data-access/catalog.store';
import { TabEntry } from '../../models/tab-entry';

const RECENT_COUNT = 5;

@Component({
  selector: 'app-exercises-page',
  imports: [
    FormsModule,
    Alert,
    Button,
    EmptyState,
    PageHeader,
    Skeleton,
    TextInput,
    CategorySection,
    TabListItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exercises-page.html',
  styleUrl: './exercises-page.scss',
})
export class ExercisesPage {
  protected readonly catalog = inject(CatalogStore);
  private readonly practice = inject(PracticeStore);

  protected readonly favorites = computed(() => this.exercisesFor(this.practice.favorites()));
  protected readonly recent = computed(() =>
    this.exercisesFor(this.practice.recent(Infinity)).slice(0, RECENT_COUNT),
  );

  constructor() {
    void this.catalog.load();
  }

  /** Ejercicios del catálogo para unas claves de práctica (`catalog:<id>`), en el mismo orden. */
  private exercisesFor(keys: readonly string[]): TabEntry[] {
    return keys
      .filter((key) => key.startsWith('catalog:'))
      .map((key) => this.catalog.find(key.slice('catalog:'.length)))
      .filter((entry): entry is TabEntry => entry?.kind === 'exercise');
  }
}
