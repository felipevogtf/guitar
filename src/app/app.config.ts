import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideNavItem } from '@core/navigation/nav-item';
import { EXERCISES_NAV, SONGS_NAV } from '@catalog/catalog.nav';
import { MY_TABS_NAV } from '@my-tabs/my-tabs.nav';
import { providePracticeStatus } from '@practice/index';
import { routes } from './app.routes';

// Zoneless: en Angular 21 es el comportamiento por defecto (no hay zone.js en el proyecto).
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(withFetch()),
    provideNavItem(EXERCISES_NAV),
    provideNavItem(SONGS_NAV),
    provideNavItem(MY_TABS_NAV),
    providePracticeStatus(),
  ],
};
