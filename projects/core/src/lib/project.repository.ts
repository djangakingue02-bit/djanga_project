import { Project, ProjectInput, Summary } from './models';

// Contrat d'accès aux données. Une classe abstraite sert aussi de clé d'injection.
export abstract class ProjectRepository {
  abstract getAll(): Promise<Project[]>; // du plus récent au plus ancien
  abstract getById(id: number): Promise<Project | undefined>;
  abstract create(input: ProjectInput): Promise<void>;
  abstract update(id: number, input: ProjectInput): Promise<void>;
  abstract delete(id: number): Promise<void>;
  abstract addSampleTask(projectId: number): Promise<void>; // provisoire, retiré au TP 3
  abstract summary(): Promise<Summary>;
}