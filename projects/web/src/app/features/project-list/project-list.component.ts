import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project, ProjectService } from 'core';

@Component({
  selector: 'app-project-list',
  imports: [RouterLink],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css',
})
export class ProjectListComponent {
  private readonly service = inject(ProjectService);

  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit() { // cycle de vie : appelé une fois, à la création du composant
    return this.run();
  }

  addTask(project: Project) {
    return this.run(() => this.service.addSampleTask(project.id));
  }

  remove(project: Project) {
    if (!confirm(`Supprimer " ${project.name} " et ses ${project.taskCount} tâche(s) ?`)) return;
    return this.run(() => this.service.delete(project.id));
  }

  // Exécute l'action demandée, recharge la liste et affiche les erreurs.
  private async run(action?: () => Promise<void>) {
    this.error.set('');
    try {
      await action?.();
      this.projects.set(await this.service.getAll());
    } catch (e) {
      console.error(e);
      this.error.set('Erreur d\'accès à la base de données.');
    } finally {
      this.loading.set(false);
    }
  }
}