import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

console.log('main: starting bootstrapApplication');
bootstrapApplication(App, appConfig)
  .then(() => console.log('main: bootstrapApplication succeeded'))
  .catch((err) => console.error('main: bootstrapApplication failed', err));
