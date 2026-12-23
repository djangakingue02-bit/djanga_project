export type TaskStatus = 'pending' | 'in_progress' | 'done';

export interface Project {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  taskCount: number;
  done: boolean; // vrai si le projet a des tâches et qu'elles sont toutes terminées
}

export type ProjectInput = Pick<Project, 'name' | 'description'>;

export interface Task {
  id: number;
  projectId: number;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string | null;
}

export interface Summary {
  projects: number;
  tasks: number;
  done: number;
  inProgress: number;
}