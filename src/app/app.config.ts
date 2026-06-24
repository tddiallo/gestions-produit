import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideClientHydration(withEventReplay()),// ceci permet de rejouer les événements utilisateur (comme les clics) qui ont eu lieu pendant le chargement de l'application, afin d'améliorer la réactivité et l'expérience utilisateur. C'est particulièrement utile pour les applications à chargement lent ou pour les utilisateurs avec des connexions internet plus lentes.
    provideHttpClient(withFetch())

  ]
};
