import { Injectable } from '@angular/core';
import initSqlJs, { Database, SqlValue } from 'sql.js';
import { loadBytes, saveBytes } from './storage';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'in_progress', 'done')),
    due_date TEXT,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );
`;

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private ready?: Promise<Database>;

  // La base est ouverte une seule fois ; chaque requête attend qu'elle soit prête.
  private open(): Promise<Database> {
    return (this.ready ??= this.init());
  }

  private async init(): Promise<Database> {
    const SQL = await initSqlJs({ locateFile: file => `/${file}` });
    const db = new SQL.Database(await loadBytes());
    db.run('PRAGMA foreign_keys = ON');
    db.run(SCHEMA);
    return db;
  }

  async query<T>(sql: string, params: SqlValue[] = []): Promise<T[]> {
    const statement = (await this.open()).prepare(sql);
    try {
      statement.bind(params);
      const rows: T[] = [];
      while (statement.step()) rows.push(statement.getAsObject() as T);
      return rows;
    } finally {
      statement.free();
    }
  }

  async execute(sql: string, params: SqlValue[] = []): Promise<void> {
    const db = await this.open();
    db.run(sql, params);
    const bytes = db.export();
    db.run('PRAGMA foreign_keys = ON'); // export() rouvre la base : réactiver
    await saveBytes(bytes);
  }
}