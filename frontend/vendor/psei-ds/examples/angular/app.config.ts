import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideDsMaterial } from '../../adapters/angular/ds-material';
import { provideDsDates } from '../../adapters/angular/ds-material-dates';
import { provideDsIcons } from '../../adapters/angular/ds-icons';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideDsMaterial(), provideDsDates(), provideDsIcons()],
};
