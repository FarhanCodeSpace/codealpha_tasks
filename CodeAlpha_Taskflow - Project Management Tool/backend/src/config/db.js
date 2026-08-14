import pg from 'pg';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbType = 'sqlite'; // 'postgres' or 'sqlite'
let pgPool = null;
let sqliteDb = null;

// Initialize Database Connection
export async function initDb() {
  const usePg = process.env.DATABASE_URL || (process.env.PGDATABASE && process.env.PGUSER);
  
  if (usePg) {
    try {
      pgPool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
        host: process.env.PGHOST || 'localhost',
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || '',
        database: process.env.PGDATABASE || 'project_management',
        port: process.env.PGPORT ? parseInt(process.env.PGPORT) : 5432,
      });
      // Test connection
      await pgPool.query('SELECT 1');
      dbType = 'postgres';
      console.log('Connected to PostgreSQL Database.');
    } catch (err) {
      console.warn('PostgreSQL connection failed, falling back to embedded SQLite DB:', err.message);
      initSqlite();
    }
  } else {
    initSqlite();
  }

  await createTables();
  if (process.env.SEED_DEMO_DATA === 'true') {
    await seedInitialData();
  }
}

function initSqlite() {
  dbType = 'sqlite';
  const dbDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.join(dbDir, 'database.sqlite');
  sqliteDb = new sqlite3.Database(dbPath);
  console.log(`Using SQLite Database at ${dbPath}`);
}

// Unified Query Execution Helper
export async function query(sql, params = []) {
  if (dbType === 'postgres') {
    const res = await pgPool.query(sql, params);
    return { rows: res.rows, rowCount: res.rowCount };
  } else {
    // SQLite execution
    return new Promise((resolve, reject) => {
      let paramIndex = 1;
      // Convert PostgreSQL $1, $2 params to SQLite ? params
      const sqliteSql = sql.replace(/\$(\d+)/g, () => '?');

      const isSelect = sql.trim().toLowerCase().startsWith('select');
      const isInsert = sql.trim().toLowerCase().startsWith('insert');

      if (isSelect) {
        sqliteDb.all(sqliteSql, params, (err, rows) => {
          if (err) return reject(err);
          resolve({ rows: rows || [], rowCount: rows ? rows.length : 0 });
        });
      } else if (isInsert) {
        sqliteDb.run(sqliteSql, params, function (err) {
          if (err) return reject(err);
          // If INSERT RETURNING * is used in query, SQLite doesn't natively return rows in run()
          // Handle RETURNING * by fetching the inserted row or returning lastID
          resolve({ rows: [{ id: this.lastID }], rowCount: this.changes, lastID: this.lastID });
        });
      } else {
        sqliteDb.run(sqliteSql, params, function (err) {
          if (err) return reject(err);
          resolve({ rows: [], rowCount: this.changes });
        });
      }
    });
  }
}

// Transaction runner or multiple queries helper
export async function execute(sql, params = []) {
  return query(sql, params);
}

// Create Schema Tables
async function createTables() {
  if (dbType === 'postgres') {
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        key VARCHAR(20) NOT NULL,
        color VARCHAR(30) DEFAULT '#6366f1',
        owner_id INT REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS project_members (
        id SERIAL PRIMARY KEY,
        project_id INT REFERENCES projects(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        role VARCHAR(30) DEFAULT 'member',
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(project_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS lists (
        id SERIAL PRIMARY KEY,
        project_id INT REFERENCES projects(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        position DOUBLE PRECISION NOT NULL,
        color VARCHAR(30) DEFAULT '#94a3b8',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        project_id INT REFERENCES projects(id) ON DELETE CASCADE,
        list_id INT REFERENCES lists(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        priority VARCHAR(30) DEFAULT 'medium',
        status VARCHAR(50) DEFAULT 'todo',
        assignee_id INT REFERENCES users(id) ON DELETE SET NULL,
        creator_id INT REFERENCES users(id) ON DELETE SET NULL,
        due_date VARCHAR(50),
        position DOUBLE PRECISION NOT NULL DEFAULT 65536,
        story_points INT DEFAULT 1,
        tags TEXT DEFAULT '[]',
        subtasks TEXT DEFAULT '[]',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS task_comments (
        id SERIAL PRIMARY KEY,
        task_id INT REFERENCES tasks(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        sender_id INT REFERENCES users(id) ON DELETE SET NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        link TEXT,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } else {
    // SQLite Tables
    return new Promise((resolve, reject) => {
      sqliteDb.serialize(() => {
        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            avatar_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            key TEXT NOT NULL,
            color TEXT DEFAULT '#6366f1',
            owner_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS project_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            user_id INTEGER,
            role TEXT DEFAULT 'member',
            joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(project_id, user_id),
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            name TEXT NOT NULL,
            position REAL NOT NULL,
            color TEXT DEFAULT '#94a3b8',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            list_id INTEGER,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT DEFAULT 'medium',
            status TEXT DEFAULT 'todo',
            assignee_id INTEGER,
            creator_id INTEGER,
            due_date TEXT,
            position REAL NOT NULL DEFAULT 65536,
            story_points INTEGER DEFAULT 1,
            tags TEXT DEFAULT '[]',
            subtasks TEXT DEFAULT '[]',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE,
            FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
            FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE SET NULL
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS task_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER,
            user_id INTEGER,
            comment TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            sender_id INTEGER,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT,
            link TEXT,
            is_read INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
  }
}

// Initial Mock / Demo Data Seeding
export async function seedInitialData() {
  const usersRes = await query('SELECT COUNT(*) as count FROM users');
  const count = parseInt(usersRes.rows[0].count || usersRes.rows[0]['COUNT(*)'] || 0);

  if (count > 0) return; // Data already exists

  console.log('Seeding initial demo workspace data...');
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create Demo Users
  const user1 = await query(
    'INSERT INTO users (name, email, password_hash, avatar_url) VALUES ($1, $2, $3, $4)',
    ['Alex Chen', 'alex@taskflow.dev', passwordHash, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80']
  );
  const user2 = await query(
    'INSERT INTO users (name, email, password_hash, avatar_url) VALUES ($1, $2, $3, $4)',
    ['Sarah Jenkins', 'sarah@taskflow.dev', passwordHash, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80']
  );
  const user3 = await query(
    'INSERT INTO users (name, email, password_hash, avatar_url) VALUES ($1, $2, $3, $4)',
    ['David Kim', 'david@taskflow.dev', passwordHash, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80']
  );

  const alexId = 1;
  const sarahId = 2;
  const davidId = 3;

  // 2. Create Sample Projects
  await query(
    'INSERT INTO projects (id, name, description, key, color, owner_id) VALUES ($1, $2, $3, $4, $5, $6)',
    [1, 'Taskflow Platform v2.0', 'Next-generation project management suite with real-time WebSockets and dark UI', 'TF', '#6366f1', alexId]
  );
  await query(
    'INSERT INTO projects (id, name, description, key, color, owner_id) VALUES ($1, $2, $3, $4, $5, $6)',
    [2, 'Mobile iOS App', 'Native Swift & React Native cross-platform task manager', 'MOB', '#10b981', sarahId]
  );

  // 3. Add Project Members
  await query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)', [1, alexId, 'owner']);
  await query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)', [1, sarahId, 'admin']);
  await query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)', [1, davidId, 'member']);

  await query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)', [2, sarahId, 'owner']);
  await query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)', [2, alexId, 'member']);

  // 4. Create Project 1 Board Columns / Lists
  await query('INSERT INTO lists (id, project_id, name, position, color) VALUES ($1, $2, $3, $4, $5)', [1, 1, 'Backlog', 10000, '#64748b']);
  await query('INSERT INTO lists (id, project_id, name, position, color) VALUES ($1, $2, $3, $4, $5)', [2, 1, 'To Do', 20000, '#3b82f6']);
  await query('INSERT INTO lists (id, project_id, name, position, color) VALUES ($1, $2, $3, $4, $5)', [3, 1, 'In Progress', 30000, '#f59e0b']);
  await query('INSERT INTO lists (id, project_id, name, position, color) VALUES ($1, $2, $3, $4, $5)', [4, 1, 'In Review', 40000, '#8b5cf6']);
  await query('INSERT INTO lists (id, project_id, name, position, color) VALUES ($1, $2, $3, $4, $5)', [5, 1, 'Done', 50000, '#10b981']);

  // 5. Create Rich Tasks
  const subtasks1 = JSON.stringify([
    { id: 'st-1', title: 'Setup @dnd-kit drag context', completed: true },
    { id: 'st-2', title: 'Implement position calculation algorithm', completed: true },
    { id: 'st-3', title: 'Add fluid transition overlay during drag', completed: false }
  ]);
  const tags1 = JSON.stringify(['Frontend', 'UX', 'Core']);

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      1, 3, 'Implement Buttery Drag & Drop Kanban Board',
      'Integrate @dnd-kit/core with smooth optimistic reordering and position persistence without full list renumbering.',
      'urgent', 'In Progress', alexId, sarahId, '2026-08-10', 10000.0, 5, tags1, subtasks1
    ]
  );

  const subtasks2 = JSON.stringify([
    { id: 'st-4', title: 'Configure JWT secret token', completed: true },
    { id: 'st-5', title: 'Add 1-click preset demo logins', completed: true }
  ]);
  const tags2 = JSON.stringify(['Backend', 'Auth', 'Security']);

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      1, 5, 'Setup Authentication System & Presets',
      'Full JWT authentication system with password hashing and preset persona accounts for rapid evaluation.',
      'high', 'Done', davidId, alexId, '2026-08-05', 20000.0, 3, tags2, subtasks2
    ]
  );

  const subtasks3 = JSON.stringify([
    { id: 'st-6', title: 'Task moved real-time event emission', completed: false },
    { id: 'st-7', title: 'Live unread notification counter badge', completed: false }
  ]);
  const tags3 = JSON.stringify(['WebSockets', 'Real-time', 'Backend']);

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      1, 3, 'Socket.io Live Multi-User Synchronization',
      'Broadcast task movements, new comments, and live presence badges to all active board subscribers.',
      'urgent', 'In Progress', sarahId, alexId, '2026-08-12', 30000.0, 8, tags3, subtasks3
    ]
  );

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      1, 2, 'Build Interactive Command Palette (Cmd+K)',
      'Global hotkey accessible modal allowing quick jumping across views, searching tasks, and toggling themes.',
      'medium', 'To Do', davidId, alexId, '2026-08-15', 40000.0, 2, JSON.stringify(['UX', 'Shortcut']), '[]'
    ]
  );

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      1, 1, 'Gantt Timeline & Analytics Views',
      'Provide visual timeline views for project milestone planning and progress charts.',
      'low', 'Backlog', alexId, sarahId, '2026-08-20', 50000.0, 5, JSON.stringify(['Analytics', 'Gantt']), '[]'
    ]
  );

  // 6. Create Initial Comments
  await query(
    'INSERT INTO task_comments (task_id, user_id, comment) VALUES ($1, $2, $3)',
    [1, sarahId, 'Hey Alex, drag-and-drop animation looks super smooth! Make sure we retain column filters when switching views.']
  );
  await query(
    'INSERT INTO task_comments (task_id, user_id, comment) VALUES ($1, $2, $3)',
    [1, alexId, 'Thanks Sarah! The @dnd-kit implementation handles column positioning with floating point offsets perfectly.']
  );

  // 7. Create Initial Notifications
  await query(
    'INSERT INTO notifications (user_id, sender_id, type, title, content, link) VALUES ($1, $2, $3, $4, $5, $6)',
    [alexId, sarahId, 'task_assigned', 'Assigned to Task', 'Sarah Jenkins assigned you to "Implement Buttery Drag & Drop Kanban Board"', '/projects/1']
  );
  await query(
    'INSERT INTO notifications (user_id, sender_id, type, title, content, link) VALUES ($1, $2, $3, $4, $5, $6)',
    [alexId, davidId, 'comment_added', 'New Comment', 'David Kim commented on "Socket.io Live Synchronization"', '/projects/1']
  );

  console.log('Demo workspace seeded successfully!');
}

// Reset Database tables to clean pristine state
export async function resetDatabase() {
  await query('DELETE FROM notifications');
  await query('DELETE FROM task_comments');
  await query('DELETE FROM tasks');
  await query('DELETE FROM lists');
  await query('DELETE FROM project_members');
  await query('DELETE FROM projects');
  await query('DELETE FROM users');
  console.log('Database reset to clean state (all tables emptied).');
}

