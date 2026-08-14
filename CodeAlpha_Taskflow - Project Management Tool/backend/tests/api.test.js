import test from 'node:test';
import assert from 'node:assert/strict';
import { initDb, query, resetDatabase } from '../src/config/db.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../src/middleware/auth.js';

test.before(async () => {
  process.env.NODE_ENV = 'test';
  await initDb();
  await resetDatabase();
});

test.after(async () => {
  await resetDatabase();
});

test('1. Database Tables Initialization & Pristine State', async () => {
  const usersCount = await query('SELECT COUNT(*) as count FROM users');
  const count = parseInt(usersCount.rows[0].count || usersCount.rows[0]['COUNT(*)'] || 0);
  assert.equal(count, 0, 'Initial database should contain 0 users');
});

test('2. User Authentication System - Registration', async () => {
  const name = 'Client Admin';
  const email = 'admin@enterprise.com';
  const password = 'SecurePassword123!';
  const passwordHash = await bcrypt.hash(password, 10);

  // Direct insert to test user creation
  const insertRes = await query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)',
    [name, email, passwordHash]
  );
  
  const userRes = await query('SELECT id, name, email, created_at FROM users WHERE email = $1', [email]);
  assert.equal(userRes.rows.length, 1);
  const user = userRes.rows[0];

  assert.equal(user.name, 'Client Admin');
  assert.equal(user.email, 'admin@enterprise.com');
  assert.ok(user.id, 'User should have a valid ID');

  // Verify JWT Generation
  const token = generateToken(user);
  assert.ok(token, 'JWT Token should be successfully generated');
});

test('3. Password Hashing & Password Match Verification', async () => {
  const email = 'admin@enterprise.com';
  const userRes = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = userRes.rows[0];

  const validMatch = await bcrypt.compare('SecurePassword123!', user.password_hash);
  assert.equal(validMatch, true, 'Valid password should match bcrypt hash');

  const invalidMatch = await bcrypt.compare('WrongPassword', user.password_hash);
  assert.equal(invalidMatch, false, 'Invalid password should fail bcrypt match');
});

test('4. Project & Kanban Board Management', async () => {
  const ownerRes = await query('SELECT * FROM users WHERE email = $1', ['admin@enterprise.com']);
  const owner = ownerRes.rows[0];

  // Insert Project
  await query(
    'INSERT INTO projects (name, description, key, color, owner_id) VALUES ($1, $2, $3, $4, $5)',
    ['Core System Launch', 'Main corporate deployment project', 'CSL', '#6366f1', owner.id]
  );

  const projRes = await query('SELECT * FROM projects WHERE key = $1', ['CSL']);
  assert.equal(projRes.rows.length, 1);
  const project = projRes.rows[0];

  assert.equal(project.name, 'Core System Launch');
  assert.equal(project.key, 'CSL');

  // Add owner to project_members
  await query(
    'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
    [project.id, owner.id, 'owner']
  );

  const memberRes = await query('SELECT * FROM project_members WHERE project_id = $1', [project.id]);
  assert.equal(memberRes.rows.length, 1);
  assert.equal(memberRes.rows[0].role, 'owner');

  // Create Kanban Lists
  const lists = ['Backlog', 'To Do', 'In Progress', 'In Review', 'Done'];
  for (let i = 0; i < lists.length; i++) {
    await query(
      'INSERT INTO lists (project_id, name, position, color) VALUES ($1, $2, $3, $4)',
      [project.id, lists[i], (i + 1) * 10000, '#6366f1']
    );
  }

  const createdLists = await query('SELECT * FROM lists WHERE project_id = $1 ORDER BY position ASC', [project.id]);
  assert.equal(createdLists.rows.length, 5);
  assert.equal(createdLists.rows[0].name, 'Backlog');
  assert.equal(createdLists.rows[4].name, 'Done');
});

test('5. Task Creation & Kanban Position Management', async () => {
  const projRes = await query('SELECT id FROM projects WHERE key = $1', ['CSL']);
  const projectId = projRes.rows[0].id;

  const listRes = await query('SELECT id FROM lists WHERE project_id = $1 AND name = $2', [projectId, 'To Do']);
  const listId = listRes.rows[0].id;

  const ownerRes = await query('SELECT id FROM users WHERE email = $1', ['admin@enterprise.com']);
  const ownerId = ownerRes.rows[0].id;

  // Insert Task
  const tags = JSON.stringify(['DevOps', 'Security']);
  const subtasks = JSON.stringify([{ id: 'st-1', title: 'Check SSL certs', completed: true }]);

  await query(
    `INSERT INTO tasks (project_id, list_id, title, description, priority, status, creator_id, assignee_id, due_date, position, story_points, tags, subtasks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [projectId, listId, 'Configure Production Server', 'Deploy to AWS ECS cluster', 'urgent', 'To Do', ownerId, ownerId, '2026-09-01', 10000.0, 5, tags, subtasks]
  );

  const taskRes = await query('SELECT * FROM tasks WHERE project_id = $1', [projectId]);
  assert.equal(taskRes.rows.length, 1);
  const task = taskRes.rows[0];

  assert.equal(task.title, 'Configure Production Server');
  assert.equal(task.priority, 'urgent');
  assert.equal(task.story_points, 5);

  // Update Task Position / Move to 'In Progress'
  const inProgressList = await query('SELECT id FROM lists WHERE project_id = $1 AND name = $2', [projectId, 'In Progress']);
  const inProgressId = inProgressList.rows[0].id;

  await query('UPDATE tasks SET list_id = $1, status = $2 WHERE id = $3', [inProgressId, 'In Progress', task.id]);
  const updatedTask = await query('SELECT * FROM tasks WHERE id = $1', [task.id]);

  assert.equal(updatedTask.rows[0].list_id, inProgressId);
  assert.equal(updatedTask.rows[0].status, 'In Progress');
});

test('6. Real-Time Notification Workflow', async () => {
  const userRes = await query('SELECT id FROM users WHERE email = $1', ['admin@enterprise.com']);
  const userId = userRes.rows[0].id;

  await query(
    `INSERT INTO notifications (user_id, type, title, content, link)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, 'system', 'Welcome to Taskflow', 'Your enterprise workspace is now ready.', '/']
  );

  const notifRes = await query('SELECT * FROM notifications WHERE user_id = $1', [userId]);
  assert.equal(notifRes.rows.length, 1);
  assert.equal(notifRes.rows[0].is_read, 0);

  // Mark as read
  await query('UPDATE notifications SET is_read = 1 WHERE id = $1', [notifRes.rows[0].id]);
  const readRes = await query('SELECT is_read FROM notifications WHERE id = $1', [notifRes.rows[0].id]);
  assert.equal(readRes.rows[0].is_read, 1);
});
