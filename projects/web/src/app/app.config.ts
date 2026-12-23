import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { ProjectRepository } from 'core';
import { SqliteProjectRepository } from './data/sqlite-project.repository';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes),
  { provide: ProjectRepository, useClass: SqliteProjectRepository },],
};
