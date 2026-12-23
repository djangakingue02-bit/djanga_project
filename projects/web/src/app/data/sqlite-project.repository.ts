import { Injectable, inject } from '@angular/core';
import { Project, ProjectInput, ProjectRepository, Summary } from 'core';
import { DatabaseService } from './database.service';

interface ProjectRow {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  task_count: number;
  done_count: number;
}

const SELECT = `
  SELECT p.id, p.name, p.description, p.created_at,
      COUNT(t.id) AS task_count,
      COUNT(CASE WHEN t.status = 'done' THEN 1 END) AS done_count
  FROM projects p LEFT JOIN tasks t ON t.project_id = p.id`;

const toProject = (r: ProjectRow): Project => ({
  id: r.id,
  name: r.name,
  description: r.description ?? '',
  createdAt: r.created_at,
  taskCount: r.task_count,
  done: r.task_count > 0 && r.task_count === r.done_count,
});

@Injectable()
export class SqliteProjectRepository extends ProjectRepository {
  private readonly db = inject(DatabaseService);

  async getAll() {
    const rows = await this.db.query<ProjectRow>(`${SELECT} GROUP BY p.id ORDER BY p.id DESC`);
    return rows.map(toProject);
  }

  async getById(id: number) {
    const rows = await this.db.query<ProjectRow>(`${SELECT} WHERE p.id = ? GROUP BY p.id`, [id]);
    return rows.map(toProject).at(0);
  }

  // Les ? reçoivent les valeurs : jamais de saisie concaténée dans le SQL.
  create({ name, description }: ProjectInput) {
    return this.db.execute(
      'INSERT INTO projects (name, description, created_at) VALUES (?, ?, ?)',
      [name, description, new Date().toISOString()],
    );
  }

  update(id: number, { name, description }: ProjectInput) {
    return this.db.execute('UPDATE projects SET name = ?, description = ? WHERE id = ?', [name, description, id]);
  }

  delete(id: number) {
    return this.db.execute('DELETE FROM projects WHERE id = ?', [id]);
  }

  addSampleTask(projectId: number) {
    return this.db.execute('INSERT INTO tasks (project_id, title) VALUES (?, ?)', [projectId, 'Tâche d\'essai']);
  }

  async summary(): Promise<Summary> {
    const [row] = await this.db.query<Summary>(`
      SELECT (SELECT COUNT(*) FROM projects) AS projects,
        COUNT(*) AS tasks,
        COUNT(CASE WHEN status = 'done' THEN 1 END) AS done,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) AS inProgress
      FROM tasks`);
    return row;
  }
}