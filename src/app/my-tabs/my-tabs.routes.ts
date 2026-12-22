import { Routes } from '@angular/router';

export const MY_TABS_ROUTES: Routes = [
  {
    path: '',
    title: 'Mis tabs · Guitar',
    loadComponent: () => import('./pages/my-tabs-page/my-tabs-page').then((m) => m.MyTabsPage),
  },
];
