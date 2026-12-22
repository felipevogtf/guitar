import { Routes } from '@angular/router';

export const PLAYER_ROUTES: Routes = [
  {
    path: ':source/:id',
    title: 'Reproductor · Guitar',
    // El shell muestra el reproductor a ancho completo, con el menú como panel flotante.
    data: { immersive: true },
    loadComponent: () => import('./pages/player-page/player-page').then((m) => m.PlayerPage),
  },
];
