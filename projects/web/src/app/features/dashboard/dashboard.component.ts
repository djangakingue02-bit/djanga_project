import { Component, inject, signal } from '@angular/core';
import { Project, ProjectService, Summary } from 'core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly service = inject(ProjectService);

  readonly stats = signal<Summary>({ projects: 0, tasks: 0, done: 0, inProgress: 0 });
  readonly latest = signal<Project[]>([]);
  readonly error = signal('');

  async ngOnInit() {
    try {
      this.stats.set(await this.service.summary());
      this.latest.set((await this.service.getAll()).slice(0, 3));
    } catch (e) {
      console.error(e);
      this.error.set('Erreur d\'accès à la base de données.');
    }
  }
}