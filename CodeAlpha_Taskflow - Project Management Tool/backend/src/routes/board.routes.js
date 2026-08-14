import express from 'express';
import { query } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create new board list/column
router.post('/projects/:projectId/lists', authenticateToken, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, color } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Column name is required' });
    }

    // Get max position
    const maxPosRes = await query('SELECT MAX(position) as max_pos FROM lists WHERE project_id = $1', [projectId]);
    const maxPos = parseFloat(maxPosRes.rows[0]?.max_pos || 0);
    const newPos = maxPos + 10000.0;

    await query(
      'INSERT INTO lists (project_id, name, position, color) VALUES ($1, $2, $3, $4)',
      [projectId, name, newPos, color || '#64748b']
    );

    const newList = await query(
      'SELECT * FROM lists WHERE project_id = $1 ORDER BY id DESC LIMIT 1',
      [projectId]
    );

    res.status(201).json({ list: newList.rows[0] });
  } catch (err) {
    console.error('Create list error:', err);
    res.status(500).json({ error: 'Failed to create list' });
  }
});

// Update list (name, color, or reorder column position)
router.put('/lists/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color, position } = req.body;

    await query(
      `UPDATE lists
       SET name = COALESCE($1, name),
           color = COALESCE($2, color),
           position = COALESCE($3, position)
       WHERE id = $4`,
      [name, color, position, id]
    );

    const updated = await query('SELECT * FROM lists WHERE id = $1', [id]);
    res.json({ list: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update list' });
  }
});

// Delete list column
router.delete('/lists/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM lists WHERE id = $1', [id]);
    res.json({ message: 'List deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete list' });
  }
});

export default router;
