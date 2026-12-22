import { Routes } from '@angular/router';

export const SONGS_ROUTES: Routes = [
  {
    path: '',
    title: 'Canciones · Guitar',
    loadComponent: () => import('./pages/songs-page/songs-page').then((m) => m.SongsPage),
  },
];
