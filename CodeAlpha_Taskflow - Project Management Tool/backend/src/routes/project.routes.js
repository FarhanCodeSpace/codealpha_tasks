import express from 'express';
import { query } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all projects for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const projectsRes = await query(
      `SELECT p.*, pm.role as user_role,
              (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count,
              (SELECT COUNT(*) FROM project_members pm2 WHERE pm2.project_id = p.id) as member_count
       FROM projects p
       JOIN project_members pm ON p.id = pm.project_id
       WHERE pm.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({ projects: projectsRes.rows });
  } catch (err) {
    console.error('Fetch projects error:', err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Create new project
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, key, color } = req.body;
    if (!name || !key) {
      return res.status(400).json({ error: 'Project name and key are required' });
    }

    const projectKey = key.toUpperCase().trim().slice(0, 10);
    const projectColor = color || '#6366f1';

    // Insert project
    const projRes = await query(
      `INSERT INTO projects (name, description, key, color, owner_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [name, description || '', projectKey, projectColor, req.user.id]
    );

    // Get created project ID
    const newProj = await query('SELECT * FROM projects WHERE key = $1 ORDER BY id DESC LIMIT 1', [projectKey]);
    const project = newProj.rows[0];

    // Add creator as Owner
    await query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
      [project.id, req.user.id, 'owner']
    );

    // Create default Kanban lists/columns for project
    const defaultLists = [
      { name: 'Backlog', pos: 10000, color: '#64748b' },
      { name: 'To Do', pos: 20000, color: '#3b82f6' },
      { name: 'In Progress', pos: 30000, color: '#f59e0b' },
      { name: 'In Review', pos: 40000, color: '#8b5cf6' },
      { name: 'Done', pos: 50000, color: '#10b981' }
    ];

    for (const list of defaultLists) {
      await query(
        'INSERT INTO lists (project_id, name, position, color) VALUES ($1, $2, $3, $4)',
        [project.id, list.name, list.pos, list.color]
      );
    }

    res.status(201).json({ project });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Get detailed project data (with lists, tasks, and members)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const projectId = req.params.id;

    // Check membership
    const memberCheck = await query(
      'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
      [projectId, req.user.id]
    );
    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied to this project' });
    }

    // Fetch project
    const projRes = await query('SELECT * FROM projects WHERE id = $1', [projectId]);
    if (projRes.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const project = projRes.rows[0];

    // Fetch lists
    const listsRes = await query('SELECT * FROM lists WHERE project_id = $1 ORDER BY position ASC', [projectId]);

    // Fetch members with user info
    const membersRes = await query(
      `SELECT pm.id, pm.role, pm.joined_at, u.id as user_id, u.name, u.email, u.avatar_url
       FROM project_members pm
       JOIN users u ON pm.user_id = u.id
       WHERE pm.project_id = $1
       ORDER BY pm.joined_at ASC`,
      [projectId]
    );

    // Fetch tasks with assignee and list details
    const tasksRes = await query(
      `SELECT t.*, u.name as assignee_name, u.avatar_url as assignee_avatar,
              c.name as creator_name
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       LEFT JOIN users c ON t.creator_id = c.id
       WHERE t.project_id = $1
       ORDER BY t.position ASC`,
      [projectId]
    );

    // Parse JSON tags & subtasks for tasks
    const tasks = tasksRes.rows.map(task => ({
      ...task,
      tags: typeof task.tags === 'string' ? JSON.parse(task.tags || '[]') : task.tags || [],
      subtasks: typeof task.subtasks === 'string' ? JSON.parse(task.subtasks || '[]') : task.subtasks || []
    }));

    res.json({
      project,
      userRole: memberCheck.rows[0].role,
      lists: listsRes.rows,
      members: membersRes.rows,
      tasks
    });
  } catch (err) {
    console.error('Fetch project details error:', err);
    res.status(500).json({ error: 'Failed to fetch project details' });
  }
});

// Update project
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const projectId = req.params.id;
    const { name, description, color } = req.body;

    await query(
      `UPDATE projects SET name = COALESCE($1, name), description = COALESCE($2, description), color = COALESCE($3, color)
       WHERE id = $4`,
      [name, description, color, projectId]
    );

    const updated = await query('SELECT * FROM projects WHERE id = $1', [projectId]);
    res.json({ project: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Add member to project
router.post('/:id/members', authenticateToken, async (req, res) => {
  try {
    const projectId = req.params.id;
    const { user_id, role } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'user_id is required' });
    }

    await query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [projectId, user_id, role || 'member']
    );

    // Create notification for added user
    const projRes = await query('SELECT name FROM projects WHERE id = $1', [projectId]);
    const projName = projRes.rows[0]?.name || 'a project';

    await query(
      `INSERT INTO notifications (user_id, sender_id, type, title, content, link)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [user_id, req.user.id, 'project_invite', 'Project Invitation', `You were added to project "${projName}"`, `/projects/${projectId}`]
    );

    res.json({ message: 'Member added successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add project member' });
  }
});

export default router;
