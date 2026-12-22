import { Routes } from '@angular/router';

export const EXERCISES_ROUTES: Routes = [
  {
    path: '',
    title: 'Ejercicios · Guitar',
    loadComponent: () =>
      import('./pages/exercises-page/exercises-page').then((m) => m.ExercisesPage),
  },
];
