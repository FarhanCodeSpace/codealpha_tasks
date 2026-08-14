import express from 'express';
import { query } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create Task
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { project_id, list_id, title, description, priority, assignee_id, due_date, story_points, tags } = req.body;

    if (!project_id || !list_id || !title) {
      return res.status(400).json({ error: 'project_id, list_id, and title are required' });
    }

    // Determine target list position
    const maxPosRes = await query('SELECT MAX(position) as max_pos FROM tasks WHERE list_id = $1', [list_id]);
    const maxPos = parseFloat(maxPosRes.rows[0]?.max_pos || 0);
    const position = maxPos > 0 ? maxPos + 10000.0 : 65536.0;

    const tagsJson = JSON.stringify(tags || []);
    const subtasksJson = JSON.stringify([]);

    await query(
      `INSERT INTO tasks (project_id, list_id, title, description, priority, status, assignee_id, creator_id, due_date, position, story_points, tags, subtasks)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        project_id,
        list_id,
        title,
        description || '',
        priority || 'medium',
        'todo',
        assignee_id || null,
        req.user.id,
        due_date || null,
        position,
        story_points || 1,
        tagsJson,
        subtasksJson
      ]
    );

    const newTaskRes = await query(
      `SELECT t.*, u.name as assignee_name, u.avatar_url as assignee_avatar
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       WHERE t.project_id = $1 ORDER BY t.id DESC LIMIT 1`,
      [project_id]
    );

    const task = newTaskRes.rows[0];
    task.tags = JSON.parse(task.tags || '[]');
    task.subtasks = JSON.parse(task.subtasks || '[]');

    // Notify assignee if assigned
    if (assignee_id && parseInt(assignee_id) !== req.user.id) {
      await query(
        `INSERT INTO notifications (user_id, sender_id, type, title, content, link)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [assignee_id, req.user.id, 'task_assigned', 'New Task Assigned', `You were assigned to "${title}"`, `/projects/${project_id}`]
      );
    }

    res.status(201).json({ task });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update Task Details
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, list_id, assignee_id, due_date, story_points, tags, subtasks } = req.body;

    const tagsJson = tags !== undefined ? JSON.stringify(tags) : null;
    const subtasksJson = subtasks !== undefined ? JSON.stringify(subtasks) : null;

    await query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           priority = COALESCE($3, priority),
           status = COALESCE($4, status),
           list_id = COALESCE($5, list_id),
           assignee_id = COALESCE($6, assignee_id),
           due_date = COALESCE($7, due_date),
           story_points = COALESCE($8, story_points),
           tags = COALESCE($9, tags),
           subtasks = COALESCE($10, subtasks),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $11`,
      [title, description, priority, status, list_id, assignee_id, due_date, story_points, tagsJson, subtasksJson, id]
    );

    const updatedRes = await query(
      `SELECT t.*, u.name as assignee_name, u.avatar_url as assignee_avatar
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       WHERE t.id = $1`,
      [id]
    );

    const task = updatedRes.rows[0];
    task.tags = typeof task.tags === 'string' ? JSON.parse(task.tags || '[]') : task.tags || [];
    task.subtasks = typeof task.subtasks === 'string' ? JSON.parse(task.subtasks || '[]') : task.subtasks || [];

    res.json({ task });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Drag & Drop Task Reordering (Moves task to target column + position)
router.patch('/:id/move', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { target_list_id, position } = req.body;

    if (position === undefined) {
      return res.status(400).json({ error: 'position is required' });
    }

    await query(
      `UPDATE tasks
       SET list_id = COALESCE($1, list_id),
           position = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [target_list_id, parseFloat(position), id]
    );

    const updatedRes = await query(
      `SELECT t.*, u.name as assignee_name, u.avatar_url as assignee_avatar
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       WHERE t.id = $1`,
      [id]
    );

    const task = updatedRes.rows[0];
    task.tags = typeof task.tags === 'string' ? JSON.parse(task.tags || '[]') : task.tags || [];
    task.subtasks = typeof task.subtasks === 'string' ? JSON.parse(task.subtasks || '[]') : task.subtasks || [];

    res.json({ task });
  } catch (err) {
    console.error('Move task error:', err);
    res.status(500).json({ error: 'Failed to reorder task' });
  }
});

// Delete Task
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM tasks WHERE id = $1', [id]);
    res.json({ message: 'Task deleted successfully', id: parseInt(id) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
