import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'exercises' },
  {
    path: 'exercises',
    loadChildren: () => import('@catalog/exercises.routes').then((m) => m.EXERCISES_ROUTES),
  },
  {
    path: 'songs',
    loadChildren: () => import('@catalog/songs.routes').then((m) => m.SONGS_ROUTES),
  },
  {
    path: 'my-tabs',
    loadChildren: () => import('@my-tabs/my-tabs.routes').then((m) => m.MY_TABS_ROUTES),
  },
  {
    path: 'play',
    loadChildren: () => import('@player/player.routes').then((m) => m.PLAYER_ROUTES),
  },
  {
    path: '**',
    title: 'No encontrado · Guitar',
    loadComponent: () =>
      import('@core/pages/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
