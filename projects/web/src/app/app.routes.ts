import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProjectFormComponent } from './features/project-form/project-form.component';
import { ProjectListComponent } from './features/project-list/project-list.component';
import { TaskListComponent } from './features/task-list/task-list.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'projects', component: ProjectListComponent },
  { path: 'projects/new', component: ProjectFormComponent },
  { path: 'projects/:id/edit', component: ProjectFormComponent },
  { path: 'tasks', component: TaskListComponent },
  { path: '**', redirectTo: '' }, // toujours en dernier
];