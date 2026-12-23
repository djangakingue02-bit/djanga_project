import { Injectable, inject } from '@angular/core';
import { ProjectInput } from './models';
import { ProjectRepository } from './project.repository';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly repository = inject(ProjectRepository);

  getAll() { return this.repository.getAll(); }
  getById(id: number) { return this.repository.getById(id); }
  delete(id: number) { return this.repository.delete(id); }
  addSampleTask(projectId: number) { return this.repository.addSampleTask(projectId); }
  summary() { return this.repository.summary(); }

  // Règle métier : vérifiée ici, quel que soit l'écran qui appelle.
  async save(input: ProjectInput, id?: number): Promise<void> {
    const clean = { name: input.name.trim(), description: input.description.trim() };
    if (clean.name.length < 3) {
      throw new Error('Le nom doit contenir au moins 3 caractères.');
    }
    await (id === undefined ? this.repository.create(clean) : this.repository.update(id, clean));
  }
}